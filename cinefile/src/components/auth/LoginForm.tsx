"use client";

import { useState } from "react";

export default function LoginForm() {
    const [email, setEmail] = useState("");
    const [motDePasse, setMotDePasse] = useState("");

    const handleSubmit = async (
        e: React.FormEvent
    ) => {
        e.preventDefault();
        const response = await fetch(
            "/api/auth/connexion",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    motDePasse,
                }),
            }
        );

        const data = await response.json();

        console.log(data);
    };

    return (
        <div className="card w-full max-w-md bg-base-100 shadow-xl">
            <div className="card-body">
                <h1 className="text-2xl font-bold">
                    Connexion
                </h1>

                <form
                    className="space-y-4"
                    onSubmit={handleSubmit}
                >
                    <input
                        type="email"
                        placeholder="Email"
                        className="input input-bordered w-full"
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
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

                    <button
                        type="submit"
                        className="btn btn-primary w-full"
                    >
                        Se connecter
                    </button>
                </form>
            </div>
        </div>
    );
}