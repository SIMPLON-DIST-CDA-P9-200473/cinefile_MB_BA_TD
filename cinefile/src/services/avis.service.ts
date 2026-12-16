import prisma from "@/lib/prisma";

// --- METHODE : RECUPERER LES AVIS D'UN FILM ---

export async function getAvisDuFilm(idFilm: number) {

    // 1. Vérifier que le film existe bien 
    const film = await prisma.film.findUnique({
        where: { id: idFilm}
    });

    // Renvoie null si le film n'est pas trouvé
    if(!film) {
        return null
    }

    // 2. Chercher les avis de ce film dans la table des avis

    const avis = await prisma.avis.findMany({
        where: {
            idFilm: idFilm,
            masque: false // Ne pas récupérer les avis masqués
        },
        orderBy: { dateCreation: "desc" },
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
    });

    // Renvoie des avis des films avec les infos des membres associés
    return avis.map(({ membre, note, ...reste }) => ({ ...reste, auteur: membre, note: Number(note) }))
}
