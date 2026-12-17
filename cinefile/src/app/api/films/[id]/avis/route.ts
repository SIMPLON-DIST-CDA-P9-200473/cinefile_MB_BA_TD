import { getAvisDuFilm, TriAvis } from "@/services/avis.service";

// Valeur maximale d'une colonne INT en PostgreSQL (4 octets)
const ID_MAX = 2147483647;

// Pagination (doc API, section 4) : 20 avis par page par défaut, 50 au maximum
const LIMITE_PAR_DEFAUT = 20;
const LIMITE_MAX = 50;

// Tris acceptés (doc API, section 6.3)
const TRIS_AUTORISES: TriAvis[] = ["recent", "note"];

// Réponse 400 commune à toutes les erreurs de validation
function erreurValidation() {
  return Response.json(
    { statut: 400, code: "VALIDATION", message: "Les données envoyées sont invalides" },
    { status: 400 }
  );
}

// endpoint : GET /api/films/{id}/avis
// Paramètres facultatifs (query params) :
//   - page   : numéro de la page (défaut 1)
//   - limite : nombre d'avis par page (défaut 20, maximum 50)
//   - tri    : "recent" (défaut) ou "note"
// Exemple : GET /api/films/1/avis?page=2&limite=10&tri=note

// Requête HTTP GET : pour avoir les avis d'un film (paginés et triés) en passant par le service dédié
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }
) {

  // 1. Récupération de l'id depuis la requête et vérification qu'il s'agit d'un entier positif
  const { id } = await params;
  const idFilm = Number(id);

  if (!Number.isInteger(idFilm) || idFilm <= 0 || idFilm > ID_MAX) {
    return erreurValidation();
  }

  // 2. Récupération des paramètres après le "?" (query params)
  //    S'ils sont absents de l'URL, .get() renvoie null : on prend alors la valeur par défaut
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") ?? 1);
  const limite = Number(searchParams.get("limite") ?? LIMITE_PAR_DEFAUT);
  const tri = searchParams.get("tri") ?? "recent";

  // 3. Vérification des paramètres
  if (!Number.isInteger(page) || page <= 0 || page > ID_MAX) {
    return erreurValidation();
  }
  if (!Number.isInteger(limite) || limite <= 0 || limite > LIMITE_MAX) {
    return erreurValidation();
  }
  if (!TRIS_AUTORISES.includes(tri as TriAvis)) {
    return erreurValidation();
  }

  // 4. Appel du service pour récupérer les avis du film
  const avis = await getAvisDuFilm(idFilm, page, limite, tri as TriAvis);

  // 5. Si le film demandé n'existe pas on renvoie une erreur
  if (avis === null) {
    return Response.json(
      { statut: 404, code: "INTROUVABLE", message: "Film introuvable" },
      { status: 404 }
    );
  }

  // 6. Si il existe on renvoie les avis de la page et les infos de pagination
  return Response.json(avis)

}


// --- METHODE POUR AJOUTER UN AVIS --- 

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }
) {

  // 1. Récupérer l'id du film et récupérer l'id de l'utilisateur
  // 2. Conditions pour que les id soient bien valides 
  // 3. Vérification que la note est comprise entre 0.5 et 5
  // 4. Vérification que le contenu de critique ne dépasse pas 2000 caractères
  // 5. Vérification que le film existe 
  // 6. Vérification qu'un avis n'a pas déjà été publié par cet utilisateur
  // 7. Appel du service pour créer un avis 
  // 8. Renvoyer la réponse JSON statut + contenu 
  
}