import { ApiError, reponseErreur } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { getAvisDuFilm } from "@/services/avis.service";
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
    const body = await request.json();
    const donnees = creerAvisSchema.parse(body);
    
  } catch (erreur) {
    return reponseErreur(erreur)
  }
  // 1. Récupérer l'id du film et récupérer l'id de l'utilisateur
  // 2. Conditions pour que les id soient bien valides 
  // 3. Vérification que la note est comprise entre 0.5 et 5
  // 4. Vérification que le contenu de critique ne dépasse pas 2000 caractères
  // 5. Vérification que le film existe 
  // 6. Vérification qu'un avis n'a pas déjà été publié par cet utilisateur
  // 7. Appel du service pour créer un avis 
  // 8. Renvoyer la réponse JSON statut + contenu 

}