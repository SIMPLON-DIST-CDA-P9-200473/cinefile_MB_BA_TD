import prisma from "@/lib/prisma";
import { Prisma } from "../../generated/prisma/client";
import { reponsePaginee } from "@/lib/pagination";
import type { ListerFilmsParams } from "@/validators/films";

// Ligne renvoyée par la requête SQL ci-dessous
type LigneClassement = { id: number; noteMoyenne: number | null; nombreAvis: number };

// Catalogue : recherche par titre, filtre par genre, tri, pagination (GET /api/films).
export async function listerFilms({ q, genre, tri, ordre, page, limite }: ListerFilmsParams) {
  // ── 1. Les conditions (WHERE) ────────────────────────────────────────────
  const conditions: Prisma.Sql[] = [];

  if (q) {
    // On échappe % et _ pour que la recherche les traite comme de simples caractères
    const motif = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    conditions.push(Prisma.sql`f.titre_film ILIKE ${motif}`);
  }
  if (genre) {
    conditions.push(
      Prisma.sql`EXISTS (SELECT 1 FROM appartenir a WHERE a.id_film = f.id_film AND a.id_genre = ${genre})`,
    );
  }
  const where = conditions.length ? Prisma.sql`WHERE ${Prisma.join(conditions, " AND ")}` : Prisma.empty;

  // ── 2. Le tri ────────────────────────────────────────────────────────────
  // Valeurs fixes (jamais le texte du client directement) : `tri` et `ordre` ont déjà été validés par Zod.
  const colonne = {
    dateSortie: Prisma.sql`f.date_sortie_film`,
    titre: Prisma.sql`f.titre_film`,
    note: Prisma.sql`moyenne`,
  }[tri];
  const sens = ordre === "asc" ? Prisma.sql`ASC` : Prisma.sql`DESC`;

  // ── 3. Le classement : quels films, dans quel ordre, avec leur note ──────
  // Seuls les avis non masqués comptent dans la moyenne et le nombre d'avis.
  const lignes = await prisma.$queryRaw<LigneClassement[]>`
    SELECT
      f.id_film AS id,
      ROUND(AVG(av.note_avis), 1)::float8 AS "noteMoyenne",
      COUNT(av.id_avis)::int AS "nombreAvis",
      ROUND(AVG(av.note_avis), 1) AS moyenne
    FROM film f
    LEFT JOIN avis av ON av.id_film = f.id_film AND av.masque_avis = false
    ${where}
    GROUP BY f.id_film
    ORDER BY ${colonne} ${sens} NULLS LAST, f.id_film
    LIMIT ${limite} OFFSET ${(page - 1) * limite}
  `;

  const [{ total }] = await prisma.$queryRaw<{ total: number }[]>`
    SELECT COUNT(*)::int AS total FROM film f ${where}
  `;

  // ── 4. Les infos des films de cette page, assemblées avec leur note ──────
  const donnees = await construireResumes(lignes);

  return reponsePaginee(donnees, page, limite, total);
}

// Films tendance : les mieux notés des 7 derniers jours (GET /api/films/tendances).
// Moyenne des avis NON masqués publiés sur la période, avec au moins 3 avis
// (pour qu'un film avec un seul 5 étoiles ne passe pas en tête).
// Calculé à chaque appel : rien à stocker.
export async function listerTendances(limite: number) {
  const lignes = await prisma.$queryRaw<LigneClassement[]>`
    SELECT
      f.id_film AS id,
      ROUND(AVG(av.note_avis), 1)::float8 AS "noteMoyenne",
      COUNT(av.id_avis)::int AS "nombreAvis"
    FROM film f
    JOIN avis av ON av.id_film = f.id_film
      AND av.masque_avis = false
      AND av.date_creation_avis >= NOW() - INTERVAL '7 days'
    GROUP BY f.id_film
    HAVING COUNT(av.id_avis) >= 3
    ORDER BY AVG(av.note_avis) DESC, COUNT(av.id_avis) DESC, f.id_film
    LIMIT ${limite}
  `;

  return construireResumes(lignes);
}

// Transforme des lignes { id, noteMoyenne, nombreAvis } en FilmResume (doc section 7),
// en gardant l'ordre des lignes reçues.
async function construireResumes(lignes: LigneClassement[]) {
  const films = await prisma.film.findMany({
    where: { id: { in: lignes.map((ligne) => ligne.id) } },
    select: {
      id: true,
      titre: true,
      dateSortie: true,
      affiche: true,
      genres: { select: { genre: { select: { id: true, nom: true } } } },
    },
  });

  return lignes.map((ligne) => {
    const film = films.find((f) => f.id === ligne.id)!;
    return {
      id: film.id,
      titre: film.titre,
      dateSortie: film.dateSortie.toISOString().slice(0, 10),
      affiche: film.affiche,
      genres: film.genres.map((g) => g.genre),
      noteMoyenne: ligne.noteMoyenne,
      nombreAvis: ligne.nombreAvis,
    };
  });
}
