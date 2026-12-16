"use client";

import { useState } from "react";

export default function RegisterForm() {
    const [pseudo, setPseudo] = useState("");
    const [email, setEmail] = useState("");
    const [motDePasse, setMotDePasse] = useState("");
    const [
        confirmationMotDePasse,
        setConfirmationMotDePasse,
    ] = useState("");
    const handleSubmit = async (
        e: React.FormEvent
    ) => {
        e.preventDefault();

        if (motDePasse !== confirmationMotDePasse) {
            alert("Les mots de passe ne correspondent pas");
            return;
        }

        try {
            const response = await fetch(
                "/api/auth/inscription",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        pseudo,
                        email,
                        motDePasse,
                    }),
                }
            );

            const data = await response.json();

            console.log(data);

        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="card w-full max-w-md bg-base-100 shadow-xl">
            <div className="card-body">
                <h1 className="text-2xl font-bold">
                    Inscription
                </h1>

                <form
                    className="space-y-4"
                    onSubmit={handleSubmit}
                >
                    <input
                        type="text"
                        placeholder="Pseudo"
                        className="input input-bordered w-full"
                        value={pseudo}
                        onChange={(e) => setPseudo(e.target.value)}
                    />
                    <input
                        type="email"
                        placeholder="Email"
                        className="input input-bordered w-full"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <input
                        type="password"
                        placeholder="Mot de passe"
                        className="input input-bordered w-full"
                        value={motDePasse}
                        onChange={(e) =>
                            setMotDePasse(e.target.value)
                        }
                    />

                    <input
                        type="password"
                        placeholder="Confirmer le mot de passe"
                        className="input input-bordered w-full"
                        value={confirmationMotDePasse}
                        onChange={(e) =>
                            setConfirmationMotDePasse(
                                e.target.value
                            )
                        }
                    />

                    <button
                        type="submit"
                        className="btn btn-primary w-full"
                    >
                        Créer un compte
                    </button>
                </form>
            </div>
        </div>
    );
}