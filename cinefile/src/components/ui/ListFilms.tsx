"use client"; // ce composant tourne dans le navigateur (useState / useEffect)

import { useEffect, useState } from "react";

// Le type d'un film, tel que GET /api/films le renvoie en JSON
type Film = {
  id: number;
  idTmdb: number;
  titre: string;
  dateSortie: string;           // une date arrive en texte dans le JSON : "2021-09-15T00:00:00.000Z"
  resume: string;
  bandeAnnonce: string | null;  // facultatif en base → peut valoir null
  affiche: string;
};

export default function ListeFilms() {
  // Au départ, aucun film
  const [films, setFilms] = useState<Film[]>([]);

  // Au premier affichage du composant, on appelle l'API
  useEffect(() => {
    // La fonction passée à useEffect ne peut pas être async :
    // on crée donc une fonction async à l'intérieur, puis on l'appelle
    async function chargerFilms() {
      const reponse = await fetch("/api/films"); // requête GET vers api/films/route.ts
      const data = await reponse.json();         // on attend la lecture du JSON
      setFilms(data);                            // on le range dans l'état → React réaffiche
    }
    chargerFilms();
  }, []); // [] = une seule fois, au chargement

  // On affiche un <li> par genre
  return (
    <ul>
      {films.map((film) => (
        <li key={film.id}>{film.titre}</li>
      ))}
    </ul>
  );
}