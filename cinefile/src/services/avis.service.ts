import prisma from "@/lib/prisma";

// Les deux façons de trier les avis prévues par la doc API (section 6.3)
export type TriAvis = "recent" | "note";

// --- METHODE : RECUPERER LES AVIS D'UN FILM (paginés et triés) ---

export async function getAvisDuFilm(
    idFilm: number,
    page: number,
    limite: number,
    tri: TriAvis
) {

    // 1. Vérifier que le film existe bien
    const film = await prisma.film.findUnique({
        where: { id: idFilm}
    });

    // Renvoie null si le film n'est pas trouvé
    if(!film) {
        return null
    }

    // 2. Préparer le filtre, utilisé à la fois pour chercher et pour compter
    const filtre = {
        idFilm: idFilm,
        masque: false // Ne pas récupérer les avis masqués
    };

    // 3. Préparer l'ordre de tri
    //    - "recent" : les plus récents d'abord
    //    - "note"   : les meilleures notes d'abord, puis les plus récents en cas d'égalité
    const ordre = tri === "note"
        ? [{ note: "desc" as const }, { dateCreation: "desc" as const }]
        : [{ dateCreation: "desc" as const }];

    // 4. Lancer les deux requêtes en même temps :
    //    - les avis de la page demandée
    //    - le nombre total d'avis (pour calculer le nombre de pages)
    const [avis, total] = await Promise.all([
        prisma.avis.findMany({
            where: filtre,
            orderBy: ordre,
            skip: (page - 1) * limite, // nombre d'avis à sauter (ceux des pages précédentes)
            take: limite,              // nombre d'avis à prendre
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
            page: page,
            limite: limite,
            total: total,
            totalPages: Math.ceil(total / limite),
        },
    };
}
