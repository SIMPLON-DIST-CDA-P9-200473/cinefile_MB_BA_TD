import bcrypt from "bcrypt";
import prisma from "@/lib/prisma";

interface RegisterData {
    pseudo: string;
    email: string;
    motDePasse: string;
}

export async function registerUser(
    data: RegisterData
) {
    const existingMember =
        await prisma.membre.findUnique({
            where: {
                email: data.email,
            },
        });

    if (existingMember) {
        throw new Error(
            "Un compte existe déjà avec cet email"
        );
    }

    const hashedPassword =
        await bcrypt.hash(data.motDePasse, 10);

    const member = await prisma.membre.create({
        data: {
            pseudo: data.pseudo,
            email: data.email,
            motDePasse: hashedPassword,
        },
    });

    return member;
}