// Données de test pour le développement. Lancer avec : npx prisma db seed
// Rejouable sans risque : chaque ligne est créée ou mise à jour (upsert), jamais dupliquée.
// Ne pas utiliser en production.
import "dotenv/config";
import bcrypt from "bcrypt";
import prisma from "../src/lib/prisma";

const MOT_DE_PASSE = "Popcorn2026!"; // même mot de passe pour tous les comptes de test
const IMAGE = "/placeholder-affiche.svg"; // les vraies affiches viendront de l'import TMDB

const jours = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

// ─── Genres ────────────────────────────────────────────────────────────────
const GENRES = [
  "Action",
  "Animation",
  "Aventure",
  "Comédie",
  "Crime",
  "Drame",
  "Science-fiction",
  "Thriller",
];

// ─── Personnes (identifiants TMDB indicatifs : données de test) ────────────
const PERSONNES = [
  { idTmdb: 137427, nom: "Denis Villeneuve" },
  { idTmdb: 1190668, nom: "Timothée Chalamet" },
  { idTmdb: 54693, nom: "Rebecca Ferguson" },
  { idTmdb: 17288, nom: "Oscar Isaac" },
  { idTmdb: 525, nom: "Christopher Nolan" },
  { idTmdb: 10297, nom: "Matthew McConaughey" },
  { idTmdb: 1813, nom: "Anne Hathaway" },
  { idTmdb: 21684, nom: "Bong Joon-ho" },
  { idTmdb: 20738, nom: "Song Kang-ho" },
];

// ─── Plateformes ───────────────────────────────────────────────────────────
const PLATEFORMES = [
  { idTmdb: 8, nom: "Netflix" },
  { idTmdb: 119, nom: "Prime Video" },
  { idTmdb: 337, nom: "Disney+" },
  { idTmdb: 1899, nom: "Max" },
  { idTmdb: 2, nom: "Apple TV" },
  { idTmdb: 381, nom: "Canal+" },
];

// ─── Films ─────────────────────────────────────────────────────────────────
type Offre = [plateforme: string, type: "abonnement" | "location" | "achat"];
const FILMS: {
  idTmdb: number;
  titre: string;
  dateSortie: string;
  resume: string;
  bandeAnnonce?: string;
  genres: string[];
  realisateurs: number[]; // idTmdb des personnes
  acteurs: number[];
  offres: Offre[];
}[] = [
  {
    idTmdb: 438631,
    titre: "Dune",
    dateSortie: "2021-09-15",
    resume:
      "Paul Atréides, héritier d'une grande famille, arrive sur Arrakis, la planète désertique la plus dangereuse de l'univers. Elle abrite l'épice, la ressource la plus précieuse de la galaxie, et tout le monde la convoite.",
    bandeAnnonce: "n9xhJrPXop4",
    genres: ["Science-fiction", "Aventure"],
    realisateurs: [137427],
    acteurs: [1190668, 54693, 17288],
    offres: [["Max", "abonnement"], ["Apple TV", "location"], ["Apple TV", "achat"]],
  },
  {
    idTmdb: 157336,
    titre: "Interstellar",
    dateSortie: "2014-11-05",
    resume:
      "Un groupe d'explorateurs traverse un trou de ver près de Saturne pour tenter de sauver l'humanité d'une Terre qui s'épuise.",
    genres: ["Science-fiction", "Drame", "Aventure"],
    realisateurs: [525],
    acteurs: [10297, 1813],
    offres: [["Prime Video", "abonnement"], ["Apple TV", "achat"]],
  },
  {
    idTmdb: 496243,
    titre: "Parasite",
    dateSortie: "2019-05-30",
    resume:
      "Toute la famille de Ki-taek est au chômage. Le fils réussit à se faire engager chez les Park, une famille riche, et chacun va tenter de s'infiltrer dans la maison.",
    genres: ["Thriller", "Drame", "Comédie"],
    realisateurs: [21684],
    acteurs: [20738],
    offres: [["Canal+", "abonnement"], ["Apple TV", "location"]],
  },
  {
    idTmdb: 27205,
    titre: "Inception",
    dateSortie: "2010-07-16",
    resume:
      "Dom Cobb est un voleur capable de s'introduire dans les rêves pour y dérober des secrets. On lui propose l'impossible : implanter une idée.",
    genres: ["Science-fiction", "Action", "Thriller"],
    realisateurs: [525],
    acteurs: [],
    offres: [["Netflix", "abonnement"]],
  },
  {
    idTmdb: 244786,
    titre: "Whiplash",
    dateSortie: "2014-10-15",
    resume:
      "Andrew, jeune batteur de jazz, rêve de devenir un grand. Son professeur, Fletcher, est prêt à tout pour le pousser au-delà de ses limites.",
    genres: ["Drame"],
    realisateurs: [],
    acteurs: [],
    offres: [["Canal+", "abonnement"], ["Apple TV", "location"]],
  },
  {
    idTmdb: 603,
    titre: "Matrix",
    dateSortie: "1999-06-23",
    resume:
      "Neo, un programmeur, découvre que le monde dans lequel il vit est une simulation et rejoint la résistance.",
    genres: ["Science-fiction", "Action"],
    realisateurs: [],
    acteurs: [],
    offres: [["Netflix", "abonnement"], ["Prime Video", "location"]],
  },
  {
    idTmdb: 155,
    titre: "The Dark Knight",
    dateSortie: "2008-07-16",
    resume:
      "Batman affronte le Joker, un criminel qui plonge Gotham dans le chaos et pousse le héros dans ses retranchements.",
    genres: ["Action", "Crime", "Drame"],
    realisateurs: [525],
    acteurs: [],
    offres: [["Max", "abonnement"]],
  },
  {
    idTmdb: 129,
    titre: "Le Voyage de Chihiro",
    dateSortie: "2002-04-10",
    resume:
      "Chihiro, dix ans, se retrouve piégée dans un monde d'esprits et de sorcières, où elle doit travailler dans des bains pour sauver ses parents.",
    genres: ["Animation", "Aventure"],
    realisateurs: [],
    acteurs: [],
    offres: [["Netflix", "abonnement"]],
  },
  {
    idTmdb: 475557,
    titre: "Joker",
    dateSortie: "2019-10-02",
    resume:
      "Arthur Fleck, comédien raté et marginal, sombre peu à peu dans la folie et devient le Joker.",
    genres: ["Crime", "Drame", "Thriller"],
    realisateurs: [],
    acteurs: [],
    offres: [["Max", "abonnement"]],
  },
  {
    idTmdb: 76341,
    titre: "Mad Max: Fury Road",
    dateSortie: "2015-05-14",
    resume:
      "Dans un désert post-apocalyptique, Furiosa s'enfuit avec cinq femmes captives, poursuivie par le tyran Immortan Joe et Max.",
    genres: ["Action", "Aventure", "Science-fiction"],
    realisateurs: [],
    acteurs: [],
    offres: [["Max", "abonnement"], ["Prime Video", "achat"]],
  },
];

// ─── Membres ───────────────────────────────────────────────────────────────
const MEMBRES = [
  { pseudo: "admin", email: "admin@example.com", role: "administrateur", biographie: "Compte administrateur de test." },
  { pseudo: "lea_cine", email: "lea@example.com", role: "membre", biographie: "Fan de SF et de thrillers coréens." },
  { pseudo: "hugo", email: "hugo@example.com", role: "membre", biographie: null },
  { pseudo: "nora", email: "nora@example.com", role: "membre", biographie: null },
  { pseudo: "sam", email: "sam@example.com", role: "membre", biographie: null },
];

// Qui suit qui : [suiveur, suivi]
const ABONNEMENTS: [string, string][] = [
  ["lea_cine", "hugo"],
  ["lea_cine", "sam"],
  ["hugo", "lea_cine"],
  ["nora", "lea_cine"],
];

// ─── Avis : [pseudo, titre du film, note, critique, il y a combien de jours, masqué ?] ───
// Dune, Parasite et Interstellar ont au moins 3 avis récents : ils apparaissent dans /films/tendances.
const AVIS: [string, string, number, string | null, number, boolean?][] = [
  ["lea_cine", "Dune", 4.5, "Visuellement immense, la bande-son de Zimmer fait le reste.", 1],
  ["hugo", "Dune", 2, "Visuellement énorme, mais je me suis ennuyé dans la deuxième heure.", 2],
  ["nora", "Dune", 5, "Le son au cinéma, c'est une expérience à part.", 2],
  ["sam", "Dune", 4, null, 3],
  ["lea_cine", "Parasite", 5, "Le genre de film qu'on revoit pour comprendre tous les détails.", 1],
  ["hugo", "Parasite", 4.5, "Un scénario d'une précision incroyable.", 3],
  ["nora", "Parasite", 5, null, 4],
  ["lea_cine", "Interstellar", 4, "Pleurer devant un trou noir, ça n'arrive pas souvent.", 2],
  ["hugo", "Interstellar", 5, "Mon film préféré de Nolan.", 3],
  ["sam", "Interstellar", 3.5, "Très beau, un peu long.", 5],
  ["nora", "Inception", 4.5, "Il faut le revoir pour tout saisir.", 20], // ancien : hors « tendances »
  ["hugo", "Matrix", 5, "Un classique.", 30],
  ["sam", "Joker", 1, "Avis masqué par l'administrateur (pour tester la règle).", 2, true],
];

async function main() {
  // Rôles : la migration les crée, on s'assure juste qu'ils existent.
  const roles = new Map<string, number>();
  for (const nom of ["membre", "administrateur"]) {
    const role = await prisma.role.upsert({ where: { nom }, update: {}, create: { nom } });
    roles.set(nom, role.id);
  }

  // Genres
  const genres = new Map<string, number>();
  for (const nom of GENRES) {
    const g = await prisma.genre.upsert({ where: { nom }, update: {}, create: { nom } });
    genres.set(nom, g.id);
  }

  // Personnes
  const personnes = new Map<number, number>(); // idTmdb -> id
  for (const p of PERSONNES) {
    const row = await prisma.personne.upsert({
      where: { idTmdb: p.idTmdb },
      update: { nom: p.nom },
      create: { idTmdb: p.idTmdb, nom: p.nom },
    });
    personnes.set(p.idTmdb, row.id);
  }

  // Plateformes
  const plateformes = new Map<string, number>();
  for (const p of PLATEFORMES) {
    const row = await prisma.plateforme.upsert({
      where: { idTmdb: p.idTmdb },
      update: { nom: p.nom },
      create: { idTmdb: p.idTmdb, nom: p.nom, logo: IMAGE },
    });
    plateformes.set(p.nom, row.id);
  }

  // Films et leurs liens (genres, réalisateurs, acteurs, disponibilités)
  const films = new Map<string, number>(); // titre -> id
  for (const f of FILMS) {
    const donnees = {
      titre: f.titre,
      dateSortie: new Date(f.dateSortie),
      resume: f.resume,
      bandeAnnonce: f.bandeAnnonce ?? null,
      affiche: IMAGE,
    };
    const film = await prisma.film.upsert({
      where: { idTmdb: f.idTmdb },
      update: donnees,
      create: { idTmdb: f.idTmdb, ...donnees },
    });
    films.set(f.titre, film.id);

    // On repart de zéro pour les liens de ce film, puis on les recrée.
    await prisma.appartenir.deleteMany({ where: { idFilm: film.id } });
    await prisma.realiser.deleteMany({ where: { idFilm: film.id } });
    await prisma.jouer.deleteMany({ where: { idFilm: film.id } });
    await prisma.etreDisponible.deleteMany({ where: { idFilm: film.id } });

    await prisma.appartenir.createMany({
      data: f.genres.map((nom) => ({ idFilm: film.id, idGenre: genres.get(nom)! })),
    });
    await prisma.realiser.createMany({
      data: f.realisateurs.map((t) => ({ idFilm: film.id, idPersonne: personnes.get(t)! })),
    });
    await prisma.jouer.createMany({
      data: f.acteurs.map((t) => ({ idFilm: film.id, idPersonne: personnes.get(t)! })),
    });
    await prisma.etreDisponible.createMany({
      data: f.offres.map(([nom, typeOffre]) => ({
        idFilm: film.id,
        idPlateforme: plateformes.get(nom)!,
        typeOffre,
      })),
    });
  }

  // Membres (+ leur liste « À voir », comme à l'inscription)
  const motDePasse = await bcrypt.hash(MOT_DE_PASSE, 10);
  const membres = new Map<string, number>();
  for (const m of MEMBRES) {
    const membre = await prisma.membre.upsert({
      where: { pseudo: m.pseudo },
      update: { biographie: m.biographie },
      create: {
        pseudo: m.pseudo,
        email: m.email,
        motDePasse,
        biographie: m.biographie,
        idRole: roles.get(m.role)!,
      },
    });
    membres.set(m.pseudo, membre.id);

    const dejaAVoir = await prisma.liste.findFirst({ where: { idMembre: membre.id, parDefaut: true } });
    if (!dejaAVoir) {
      await prisma.liste.create({
        data: { nom: "À voir", publique: true, parDefaut: true, idMembre: membre.id },
      });
    }
  }

  // Abonnements
  for (const [suiveur, suivi] of ABONNEMENTS) {
    const idSuiveur = membres.get(suiveur)!;
    const idSuivi = membres.get(suivi)!;
    await prisma.suivre.upsert({
      where: { idSuiveur_idSuivi: { idSuiveur, idSuivi } },
      update: {},
      create: { idSuiveur, idSuivi },
    });
  }

  // Avis (les dates sont recalculées à chaque seed pour que « tendances » reste rempli)
  for (const [pseudo, titre, note, critique, ilYaJours, masque] of AVIS) {
    const idMembre = membres.get(pseudo)!;
    const idFilm = films.get(titre)!;
    const donnees = { note, critique, dateCreation: jours(ilYaJours), masque: masque ?? false };
    await prisma.avis.upsert({
      where: { idMembre_idFilm: { idMembre, idFilm } },
      update: donnees,
      create: { idMembre, idFilm, ...donnees },
    });
  }

  // Une liste perso de Sam, avec des films dans l'ordre
  const sam = membres.get("sam")!;
  let liste = await prisma.liste.findFirst({ where: { idMembre: sam, nom: "SF à revoir" } });
  if (!liste) {
    liste = await prisma.liste.create({ data: { nom: "SF à revoir", publique: true, idMembre: sam } });
  }
  await prisma.contenir.deleteMany({ where: { idListe: liste.id } });
  await prisma.contenir.createMany({
    data: ["Dune", "Interstellar", "Matrix"].map((titre, i) => ({
      idListe: liste.id,
      idFilm: films.get(titre)!,
      position: i + 1,
    })),
  });

  // Une liste privée de Léa
  const lea = membres.get("lea_cine")!;
  let privee = await prisma.liste.findFirst({ where: { idMembre: lea, nom: "À voir ce week-end" } });
  if (!privee) {
    privee = await prisma.liste.create({ data: { nom: "À voir ce week-end", publique: false, idMembre: lea } });
  }
  await prisma.contenir.deleteMany({ where: { idListe: privee.id } });
  await prisma.contenir.createMany({
    data: ["Whiplash", "Parasite"].map((titre, i) => ({
      idListe: privee.id,
      idFilm: films.get(titre)!,
      position: i + 1,
    })),
  });

  console.log(
    `Seed terminé : ${GENRES.length} genres, ${FILMS.length} films, ${MEMBRES.length} membres, ${AVIS.length} avis.`,
  );
  console.log(`Comptes de test (mot de passe : ${MOT_DE_PASSE}) : ${MEMBRES.map((m) => m.email).join(", ")}`);
}

main()
  .catch((erreur) => {
    console.error(erreur);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
