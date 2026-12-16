import { getAvisDuFilm } from "@/services/avis.service";

// endpoint : api/films/{id}/avis

// Requête HTTP GET : pour avoir tous les avis d'un film en passant par le service dédiée
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }
) {

  // 1. Récupération de l'id depuis la requête et vérification qu'il s'agit d'un entier positif
  const { id } = await params;
  const idFilm = Number(id);

  if(!Number.isInteger(idFilm) || idFilm <= 0){
    return Response.json(
      { statut: 400, code: "VALIDATION", message: "Les données envoyées sont invalides"},
      { status: 400}
    )
  }

  // 2. Appel du service pour récupérer les avis du film
  const avis = await getAvisDuFilm(idFilm)

  // 3. Si le film demandé n'existe pas on renvoie une erreur
  if (avis === null) {
    return Response.json(
      { statut: 404, code: "INTROUVABLE", message: "Film introuvable" },
      { status: 404 }
    );
  }

  // 4. Si il existe on renvoie la réponse JSON avec le film 
  return Response.json(avis)

}
