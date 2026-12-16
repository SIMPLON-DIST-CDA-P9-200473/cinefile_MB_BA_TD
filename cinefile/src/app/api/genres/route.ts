import { listerGenres } from "@/services/genres.service";

// GET /api/genres : public
export async function GET() {
  const genres = await listerGenres();
  return Response.json(genres, { status: 200 });
}
