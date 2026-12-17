"use client";

import { useState } from "react";

interface ProfileEditFormProps {
    membre: {
        pseudo: string;
        nom: string | null;
        prenom: string | null;
    };
}

export default function ProfileEditForm({
    membre,
}: ProfileEditFormProps) {
    const [pseudo, setPseudo] = useState(membre.pseudo);
    const [nom, setNom] = useState(membre.nom ?? "");
    const [prenom, setPrenom] = useState(membre.prenom ?? "");

    return (
        <div className="card w-full max-w-md bg-base-100 shadow-xl">
            <div className="card-body">
                <h1 className="text-2xl font-bold">
                    Modifier mon profil
                </h1>

                <form className="space-y-4">
                    <div>
                        <label htmlFor="pseudo" className="label">
                            Pseudo
                        </label>

                        <input
                            id="pseudo"
                            type="text"
                            className="input input-bordered w-full"
                            value={pseudo}
                            onChange={(e) => setPseudo(e.target.value)}
                            minLength={3}
                            maxLength={50}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="nom" className="label">
                            Nom
                        </label>

                        <input
                            id="nom"
                            type="text"
                            className="input input-bordered w-full"
                            value={nom}
                            onChange={(e) => setNom(e.target.value)}
                            maxLength={100}
                        />
                    </div>

                    <div>
                        <label htmlFor="prenom" className="label">
                            Prénom
                        </label>

                        <input
                            id="prenom"
                            type="text"
                            className="input input-bordered w-full"
                            value={prenom}
                            onChange={(e) => setPrenom(e.target.value)}
                            maxLength={100}
                        />
                    </div>

                    <button
                        type="button"
                        disabled
                        className="btn btn-primary w-full"
                    >
                        Enregistrer les modifications
                    </button>
                </form>
            </div>
        </div>
    );
}