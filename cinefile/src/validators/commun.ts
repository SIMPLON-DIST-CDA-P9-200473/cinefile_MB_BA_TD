import { z } from "zod";

// Identifiant dans l'URL : arrive en texte ("12"), on le convertit en nombre.
export const idSchema = z.coerce.number().int().positive().max(2147483647);

// Pagination (doc API, section 4) : page = 1 par défaut, limite = 20 par défaut, 50 au maximum.
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limite: z.coerce.number().int().min(1).max(50).default(20),
});
