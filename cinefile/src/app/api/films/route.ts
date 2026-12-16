import { reponseErreur } from "@/lib/api";
import { listerFilms } from "@/services/films.service";
import { listerFilmsSchema } from "@/validators/films";

// GET /api/films : public
// Exemple : /api/films?q=dune&genre=7&tri=note&ordre=desc&page=1&limite=20
export async function GET(request: Request) {
  try {
    // 1. Valider les paramètres de l'URL (?q=...&page=...)
    const params = listerFilmsSchema.parse(Object.fromEntries(new URL(request.url).searchParams));

    // 2. Appeler le service
    const resultat = await listerFilms(params);

    // 3. Répondre
    return Response.json(resultat, { status: 200 });
  } catch (erreur) {
    return reponseErreur(erreur);
  }
}
