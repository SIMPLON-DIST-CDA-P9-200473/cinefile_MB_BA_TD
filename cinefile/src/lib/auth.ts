import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// Contenu du JWT signé à la connexion (voir services/auth/login.service.ts)
export type UtilisateurConnecte = {
    id: number;
    email: string;
    pseudo: string;
};

// Renvoie le membre connecté (contenu du JWT), ou null si personne n'est connecté
// ou si le jeton est absent, invalide ou expiré.
export async function getCurrentUser(): Promise<UtilisateurConnecte | null> {
    const cookieStore = await cookies();

    const token = cookieStore.get("token");

    if (!token) {
        return null;
    }

    try {
        const payload = jwt.verify(
            token.value,
            process.env.JWT_SECRET!
        );

        // jwt.verify peut renvoyer un texte (jeton non-objet) : ce n'est pas un jeton CinéFile valide
        if (typeof payload === "string") {
            return null;
        }

        return {
            id: payload.id,
            email: payload.email,
            pseudo: payload.pseudo,
        };
    } catch {
        return null;
    }
}
