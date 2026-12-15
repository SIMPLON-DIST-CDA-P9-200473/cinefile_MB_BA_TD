export default function HomePage() {
  return (
    <main className="hero min-h-[80vh]">
      <div className="hero-content text-center">
        <div>
          <h1 className="text-6xl font-bold">
            🎬 CinéFile
          </h1>

          <p className="py-6 max-w-xl">
            Découvrez des films,
            trouvez où les regarder,
            notez-les et partagez vos avis
            avec vos amis.
          </p>

          <button className="btn btn-primary">
            Découvrir les films
          </button>
        </div>
      </div>
    </main>
  );
}