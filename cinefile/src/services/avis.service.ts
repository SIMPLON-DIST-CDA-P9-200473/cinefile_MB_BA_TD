import prisma from "@/lib/prisma";
import { CreerAvisParams, ListerAvisParams } from "@/validators/avis";
import { ApiError } from "@/lib/api";

// --- METHODE : RECUPERER LES AVIS D'UN FILM (paginés et triés) ---

export async function getAvisDuFilm(
    idFilm: number,
    parametres: ListerAvisParams
) {

    // 1. Vérifier que le film existe bien
    const film = await prisma.film.findUnique({
        where: { id: idFilm }
    });

    // Renvoie une erreur si le film n'est pas trouvé
    if (!film) {
        throw new ApiError(404, "INTROUVABLE", "Film introuvable")
    }

    // 2. Préparer le filtre, utilisé à la fois pour chercher et pour compter
    const filtre = {
        idFilm: idFilm,
        masque: false // Ne pas récupérer les avis masqués
    };

    // 3. Préparer l'ordre de tri
    //    - "recent" : les plus récents d'abord
    //    - "note"   : les meilleures notes d'abord, puis les plus récents en cas d'égalité
    const ordre = parametres.tri === "note"
        ? [{ note: "desc" as const }, { dateCreation: "desc" as const }]
        : [{ dateCreation: "desc" as const }];

    // 4. Lancer les deux requêtes en même temps :
    //    - les avis de la page demandée
    //    - le nombre total d'avis (pour calculer le nombre de pages)
    const [avis, total] = await Promise.all([
        prisma.avis.findMany({
            where: filtre,
            orderBy: ordre,
            skip: (parametres.page - 1) * parametres.limite, // nombre d'avis à sauter (ceux des pages précédentes)
            take: parametres.limite,              // nombre d'avis à prendre
            // Les éléments qu'on veut récupérer depuis la table avis
            select: {
                id: true,
                note: true,
                critique: true,
                dateCreation: true,
                dateModification: true,
                // Les éléments qu'on veut récupérer depuis la table membre
                membre: { select: { id: true, pseudo: true, avatar: true } },
            },
        }),
        prisma.avis.count({ where: filtre }),
    ]);

    // 5. Renvoyer les avis de la page + les informations de pagination (format de la doc API, section 4)
    return {
        donnees: avis.map(({ membre, note, ...reste }) => ({ ...reste, auteur: membre, note: Number(note) })),
        pagination: {
            page: parametres.page,
            limite: parametres.limite,
            total: total,
            totalPages: Math.ceil(total / parametres.limite),
        },
    };
}

// --- METHODE : AJOUTER UN NOUVEL AVIS SUR UN FILM ---

export async function creerAvis(
    idFilm: number,
    idMembre: number,
    donnees: CreerAvisParams
) {

    // 1. Vérification que le film existe ou renvoie d'erreur
    const film = await prisma.film.findUnique({
        where: { id: idFilm }
    });

    if (!film) {
        throw new ApiError(404, "INTROUVABLE", "Film introuvable")
    }

    // 2. Vérification que l'utilisateur n'a pas déjà posté un avis sur ce film 
    const avisExistant = await prisma.avis.findUnique({
        where: {
            idMembre_idFilm: { idMembre: idMembre, idFilm: idFilm }
        }
    });

    if (avisExistant) {
        throw new ApiError(409, "CONFLIT", "Vous avez déjà écrit un avis pour ce film.")
    }

    // 3. Création de l'avis en base de données
    const avis = await prisma.avis.create({
        data: {
            note: donnees.note,
            critique: donnees.critique,
            idMembre: idMembre,
            idFilm: idFilm
        },
        select: {
            id: true,
            note: true,
            critique: true,
            dateCreation: true,
            dateModification: true,
            membre: { select: { id: true, pseudo: true, avatar: true } },
        },
    })

    // 4. Renvoyer l'avis créé au format de la doc API : membre → auteur, note → nombre
    const { membre, note, ...reste } = avis;
    return { ...reste, auteur: membre, note: Number(note) };
}