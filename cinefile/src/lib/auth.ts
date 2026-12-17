import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

interface AuthUser {
    id: number;
    email: string;
    pseudo: string;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token || !process.env.JWT_SECRET) {
        return null;
    }

    try {
        const payload = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (
            typeof payload === "string" ||
            typeof payload.id !== "number" ||
            typeof payload.email !== "string" ||
            typeof payload.pseudo !== "string"
        ) {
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