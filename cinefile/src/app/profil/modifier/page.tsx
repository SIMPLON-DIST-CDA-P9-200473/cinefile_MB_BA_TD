import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import ProfileEditForm from "@/components/profile/ProfileEditForm";

async function ProfileEditContent() {
    // Attendre une requête réelle avant de vérifier le JWT
    await connection();

    // Vérifier que le membre est connecté
    const user = await getCurrentUser();

    if (!user) {
        redirect("/connexion");
    }

    // Récupérer les informations actuelles
    const membre = await prisma.membre.findUnique({
        where: {
            id: user.id,
        },
        select: {
            pseudo: true,
            nom: true,
            prenom: true,
        },
    });

    if (!membre) {
        redirect("/connexion");
    }

    // Transmettre les données au formulaire
    return <ProfileEditForm membre={membre} />;
}

export default function ModifierProfilPage() {
    return (
        <main className="flex min-h-[80vh] justify-center px-4 py-12">
            <Suspense
                fallback={
                    <p className="text-center">
                        Chargement du formulaire...
                    </p>
                }
            >
                <ProfileEditContent />
            </Suspense>
        </main>
    );
}
