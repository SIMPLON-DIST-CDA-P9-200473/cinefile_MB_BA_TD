import { z } from "zod";
import { paginationSchema } from "./commun";

// Paramètres de GET /api/films (doc API, section 6.2)
export const listerFilmsSchema = paginationSchema.extend({
  q: z.string().trim().min(1).max(100).optional(),
  genre: z.coerce.number().int().positive().optional(),
  tri: z.enum(["dateSortie", "titre", "note"]).default("dateSortie"),
  ordre: z.enum(["asc", "desc"]).default("desc"),
});

export type ListerFilmsParams = z.infer<typeof listerFilmsSchema>;

// Paramètre de GET /api/films/tendances : limite = 10 par défaut (doc API, section 6.2)
export const tendancesSchema = z.object({
  limite: z.coerce.number().int().min(1).max(50).default(10),
});
