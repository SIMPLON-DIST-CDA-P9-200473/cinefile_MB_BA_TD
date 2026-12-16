import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";

export async function GET() {
    const cookieStore = await cookies();

    const token = cookieStore.get("token");

    if (!token) {
        return NextResponse.json(
            {
                success: false,
                message: "Non authentifié",
            },
            {
                status: 401,
            }
        );
    }

    const payload = jwt.verify(
        token.value,
        process.env.JWT_SECRET!
    ) as {
        id: number;
    };

    const member = await prisma.membre.findUnique({
        where: {
            id: payload.id,
        },
    });

    if (!member) {
        return NextResponse.json(
            {
                success: false,
                message: "Membre non trouvé",
            },
            {
                status: 404,
            }
        );
    }

    return NextResponse.json({
        success: true,
        member: {
            id: member?.id,
            pseudo: member?.pseudo,
            email: member?.email,
        },
    });
}