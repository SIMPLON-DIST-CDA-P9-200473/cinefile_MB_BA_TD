import prisma from "@/lib/prisma";

// Liste des genres, triés par nom (pour le filtre du catalogue).
export async function listerGenres() {
  const genres = await prisma.genre.findMany({
    orderBy: { nom: "asc" },
  });

  // On ne renvoie que ce que l'API expose : { id, nom } (objet "Genre" de la doc, section 7)
  return genres.map((genre) => ({ id: genre.id, nom: genre.nom }));
}
