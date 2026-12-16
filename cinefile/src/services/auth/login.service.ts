import bcrypt from "bcrypt";
import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";

interface LoginData {
    email: string;
    motDePasse: string;
}

export async function loginUser(
    data: LoginData
) {
    const member = await prisma.membre.findUnique({
        where: {
            email: data.email,
        },
    });

    if (!member) {
        throw new Error(
            "Email ou mot de passe incorrect"
        );
    }

    const isValidPassword =
        await bcrypt.compare(
            data.motDePasse,
            member.motDePasse
        );

    if (!isValidPassword) {
        throw new Error(
            "Email ou mot de passe incorrect"
        );
    }

    const token = jwt.sign(
        {
            id: member.id,
            email: member.email,
            pseudo: member.pseudo,
        },
        process.env.JWT_SECRET!,
        {
            expiresIn: "7d",
        }
    );

    return {
        member,
        token,
    };
}