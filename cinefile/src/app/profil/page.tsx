import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import ProfileCard from "@/components/profile/ProfileCard";

async function ProfileContent() {
  // Attendre une vraie requête avant de vérifier le JWT
  await connection();

  // Vérifier que le membre est connecté
  const user = await getCurrentUser();

  if (!user) {
    redirect("/connexion");
  }

  // Récupérer les informations du membre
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

  // Vérifier que le membre existe
  if (!membre) {
    redirect("/connexion");
  }

  // Afficher les informations du profil
  return (
    <ProfileCard
      membre={{
        ...membre,
        dateInscription: membre.dateInscription.toISOString(),
      }}
    />
  );
}

export default function ProfilPage() {
  return (
    <main className="flex min-h-[80vh] justify-center px-4 py-12">
      <Suspense
        fallback={
          <p className="text-center">
            Chargement du profil...
          </p>
        }
      >
        <ProfileContent />
      </Suspense>
    </main>
  );
}