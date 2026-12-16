import prisma from "@/lib/prisma"; // Client prisma pour avoir les méthodes des tables

// endpoint : api/films

// Fonction GET 
export async function GET(){

    // Récupérer les films par ordre alphabétique dans la BDD
    const films = await prisma.film.findMany({
        orderBy: { titre: "asc",}
    });

    // Renvoyer le JSON contenant les films
    return Response.json(films);
}
