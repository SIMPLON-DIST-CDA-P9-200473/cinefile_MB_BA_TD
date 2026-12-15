"use client";

export default function RegisterForm() {
    return (
        <div className="card w-full max-w-md bg-base-100 shadow-xl">
            <div className="card-body">
                <h1 className="text-2xl font-bold">
                    Inscription
                </h1>

                <form className="space-y-4">
                    <input
                        type="text"
                        placeholder="Pseudo"
                        className="input input-bordered w-full"
                    />

                    <input
                        type="email"
                        placeholder="Email"
                        className="input input-bordered w-full"
                    />

                    <input
                        type="password"
                        placeholder="Mot de passe"
                        className="input input-bordered w-full"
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