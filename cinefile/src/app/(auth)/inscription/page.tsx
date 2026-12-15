export default function RegisterPage() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="card bg-base-100 shadow-xl w-96">
        <div className="card-body">
          <h1 className="text-2xl font-bold">
            Inscription
          </h1>

          <input
            type="text"
            placeholder="Pseudo"
            className="input input-bordered"
          />

          <input
            type="email"
            placeholder="Email"
            className="input input-bordered"
          />

          <input
            type="password"
            placeholder="Mot de passe"
            className="input input-bordered"
          />

          <button className="btn btn-primary">
            Créer un compte
          </button>
        </div>
      </div>
    </main>
  );
}