import Link from "next/link";

export default function Navbar() {
  return (
    <div className="navbar bg-base-100 shadow">
      <div className="flex-1">
        <Link
          href="/"
          className="btn btn-ghost text-xl"
        >
          🎬 CinéFile
        </Link>
      </div>

      <div className="flex gap-2">
        <Link href="/films" className="btn btn-ghost">
          Films
        </Link>

        <Link href="/connexion" className="btn btn-ghost">
          Connexion
        </Link>

        <Link
          href="/inscription"
          className="btn btn-primary"
        >
          Inscription
        </Link>
      </div>
    </div>
  );
}