import { getAvisDuFilm } from "@/services/avis.service";

// endpoint : api/films/{id}/avis

// Requête HTTP GET : pour avoir tous les avis d'un film en passant par le service dédiée
export async function GET( request : Request, { params } : { params: Promise<{ id: string }> }
) {

    // 1. Récupération de l'id depuis la requête
    const { id } = await params;
    const idFilm = Number(id);

    // 2. Appel du service pour récupérer les avis du film
    const avis = await getAvisDuFilm(idFilm)

    // Renvoyer le JSON contenant les films
    return Response.json(avis);
}
