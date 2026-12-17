import ListeFilms from "@/components/ui/ListFilms";

// Le dossier app/films/ donne l'URL de la page : /films
export default function PageFilms() {
  return (
    <main>
      <h1>Les films</h1>
      <ListeFilms /> {/* ② le composant qui va chercher les données */}
    </main>
  );
}
