import { ZodError } from "zod";

// Erreur "attendue" : on la lance depuis un service, la route la transforme en réponse HTTP.
// Exemple : throw new ApiError(404, "INTROUVABLE", "Film introuvable");
export class ApiError extends Error {
  constructor(
    public statut: number,
    public code: string,
    message: string,
    public details?: { champ: string; message: string }[],
  ) {
    super(message);
  }
}

function corpsErreur(statut: number, code: string, message: string, details?: unknown) {
  return Response.json(
    { statut, code, message, ...(details ? { details } : {}) },
    { status: statut },
  );
}

// À appeler dans le `catch` de chaque route : produit toujours le format d'erreur de la doc (section 4).
export function reponseErreur(erreur: unknown): Response {
  if (erreur instanceof ApiError) {
    return corpsErreur(erreur.statut, erreur.code, erreur.message, erreur.details);
  }

  if (erreur instanceof ZodError) {
    const details = erreur.issues.map((issue) => ({
      champ: issue.path.join("."),
      message: issue.message,
    }));
    return corpsErreur(400, "VALIDATION", "Les données envoyées sont invalides", details);
  }

  // Erreur inattendue : on la garde dans les logs du serveur, mais on ne renvoie aucun détail technique.
  console.error(erreur);
  return corpsErreur(500, "ERREUR_SERVEUR", "Une erreur inattendue est survenue");
}
