import { reponseErreur } from "@/lib/api";
import { listerTendances } from "@/services/films.service";
import { tendancesSchema } from "@/validators/films";

// GET /api/films/tendances : public
// Exemple : /api/films/tendances?limite=5
export async function GET(request: Request) {
  try {
    const { limite } = tendancesSchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const films = await listerTendances(limite);
    return Response.json(films, { status: 200 });
  } catch (erreur) {
    return reponseErreur(erreur);
  }
}
