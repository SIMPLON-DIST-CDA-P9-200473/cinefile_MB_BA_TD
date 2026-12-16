import { NextResponse } from "next/server";
import { loginUser } from "@/services/auth/login.service";

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const { member, token } = await loginUser(body);

        const response = NextResponse.json({
            success: true,
            memberId: member.id,
            pseudo: member.pseudo,
        });

        response.cookies.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 60 * 60 * 24 * 7, // 7 jours
            path: "/",
        });

        return response;
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                message:
                    error instanceof Error
                        ? error.message
                        : "Erreur serveur",
            },
            {
                status: 401,
            }
        );
    }
}