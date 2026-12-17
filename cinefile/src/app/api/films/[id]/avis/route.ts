import { ApiError, reponseErreur } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { creerAvis, getAvisDuFilm } from "@/services/avis.service";
import { creerAvisSchema, listerAvisSchema } from "@/validators/avis";
import { idSchema } from "@/validators/commun";


// endpoint : GET /api/films/{id}/avis
// Paramètres facultatifs (query params) :
//   - page   : numéro de la page (défaut 1)
//   - limite : nombre d'avis par page (défaut 20, maximum 50)
//   - tri    : "recent" (défaut) ou "note"
// Exemple : GET /api/films/1/avis?page=2&limite=10&tri=note

// Requête HTTP GET : pour avoir les avis d'un film (paginés et triés) en passant par le service dédié
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }
) {

  try {

    // 1. Récupération de l'id du film et vérification avec le schéma
    const { id } = await params;
    const idFilm = idSchema.parse(id);

    // 2. Récupération de searchParams et validation 
    const parametres = listerAvisSchema.parse(Object.fromEntries(new URL(request.url).searchParams));

    // 3. Appel du service dédié : getAvisDuFilm
    const avis = await getAvisDuFilm(idFilm, parametres)

    // Renvoie des avis
    return Response.json(avis);

  } catch (erreur) {
    return reponseErreur(erreur)
  }
}

// --- METHODE POUR AJOUTER UN AVIS ---

// endpoint : POST /api/films/{id}/avis
// Accès : Membre (connecté)
// Corps attendu (JSON) :
//   - note     : obligatoire, de 0.5 à 5 par pas de 0.5
//   - critique : facultative, 2000 caractères maximum
// Exemple : { "note": 4, "critique": "Visuellement immense..." }
// Réponse 201 : l'avis créé
// Erreurs : 400 (données invalides), 401 (non connecté), 404 (film inexistant), 409 (avis déjà publié sur ce film)

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }
) {

  try {

    // 1. Vérification de l'authentification de l'utilisateur
    const user = await getCurrentUser();

    // Erreur renvoyée si l'utilisateur n'est pas connecté
    if(!user){
      throw new ApiError(401, "NON_AUTHENTIFIE", "Connexion requise pour publier un avis"   )
    }

    // 2. Récupération de l'id du film et vérification
    const { id } = await params;
    const idFilm = idSchema.parse(id);

    // 3. Récupération du body et vérification avec le schéma
    //    Si le corps n'est pas un JSON valide, request.json() lance une SyntaxError (qui donnerait une 500) :
    //    on la transforme en erreur 400, car c'est le client qui a envoyé des données invalides
    const body = await request.json().catch(() => {
      throw new ApiError(400, "VALIDATION", "Le corps de la requête n'est pas un JSON valide");
    });
    const donnees = creerAvisSchema.parse(body);

    // 4. Appel du service dédié : creerAvis
    const avis = await creerAvis(idFilm, user.id , donnees)

    // 5. Renvoie du code et de l'avis 
    return Response.json(avis, { status: 201});
    
  } catch (erreur) {
    return reponseErreur(erreur)
  }
}