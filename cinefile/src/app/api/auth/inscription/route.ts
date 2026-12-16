import { NextResponse } from "next/server";
import { registerUser } from "@/services/auth/register.service";

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const member = await registerUser(body);

        return NextResponse.json(
            {
                success: true,
                memberId: member.id,
            },
            {
                status: 201,
            }
        );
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
                status: 400,
            }
        );
    }
}