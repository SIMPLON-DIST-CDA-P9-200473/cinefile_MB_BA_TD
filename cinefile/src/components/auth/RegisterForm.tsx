"use client";

import { useState } from "react";

export default function RegisterForm() {
    const [email, setEmail] = useState("");
    const [motDePasse, setMotDePasse] = useState("");
    const [
        confirmationMotDePasse,
        setConfirmationMotDePasse,
    ] = useState("");

    return (
        <div className="card w-full max-w-md bg-base-100 shadow-xl">
            <div className="card-body">
                <h1 className="text-2xl font-bold">
                    Inscription
                </h1>

                <form className="space-y-4">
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