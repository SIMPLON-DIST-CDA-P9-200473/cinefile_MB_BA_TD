import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
    const user = await getCurrentUser();

    if (!user) {
        return NextResponse.json(
            {
                success: false,
                message: "Non authentifié",
            },
            { status: 401 }
        );
    }

    try {
        const membre = await prisma.membre.findUnique({
            where: {
                id: user.id,
            },
            select: {
                id: true,
                pseudo: true,
                nom: true,
                prenom: true,
                email: true,
                avatar: true,
                dateInscription: true,
            },
        });

        if (!membre) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Membre introuvable",
                },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            membre,
        });
    } catch {
        return NextResponse.json(
            {
                success: false,
                message: "Erreur serveur",
            },
            { status: 500 }
        );
    }
}