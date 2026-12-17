import Link from "next/link";

export interface ProfileMember {
    id: number;
    pseudo: string;
    nom: string | null;
    prenom: string | null;
    email: string;
    avatar: string | null;
    dateInscription: string;
}

interface ProfileCardProps {
    membre: ProfileMember;
}

export default function ProfileCard({
    membre,
}: ProfileCardProps) {
    const dateInscription = new Date(
        membre.dateInscription
    ).toLocaleDateString("fr-FR");

    return (
        <section className="card w-full max-w-xl bg-base-100 shadow-xl">
            <div className="card-body">
                <div className="flex items-center gap-4">
                    <div className="avatar placeholder">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-content">
                            <span className="text-3xl font-bold">
                                {membre.pseudo.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold">
                            {membre.pseudo}
                        </h1>

                        <p className="text-sm opacity-70">
                            Membre depuis le {dateInscription}
                        </p>
                    </div>
                </div>

                <div className="divider" />

                <div className="space-y-3">
                    <div>
                        <p className="text-sm opacity-70">Nom</p>
                        <p>{membre.nom || "Non renseigné"}</p>
                    </div>

                    <div>
                        <p className="text-sm opacity-70">Prénom</p>
                        <p>{membre.prenom || "Non renseigné"}</p>
                    </div>

                    <div>
                        <p className="text-sm opacity-70">Email</p>
                        <p>{membre.email}</p>
                    </div>
                </div>

                <div className="card-actions mt-6 justify-end">
                    <Link
                        href="/profil/modifier"
                        className="btn btn-primary"
                    >
                        Modifier mon profil
                    </Link>
                </div>
            </div>
        </section>
    );
}