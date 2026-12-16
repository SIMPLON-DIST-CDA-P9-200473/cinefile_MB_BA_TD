import ListeFilms from "@/components/ui/ListFilms";

// Le dossier app/genres/ donne l'URL de la page : /genres
export default function PageFilms() {
  return (
    <main>
      <h1>Les genres</h1>
      <ListeFilms />   {/* ② le composant qui va chercher les données */}
    </main>
  );
}