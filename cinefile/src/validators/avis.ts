import { z } from "zod";
import { paginationSchema } from "./commun";

// Paramètres de GET /api/films/[id]/avis (doc API, section 6.3)
export const listerAvisSchema = paginationSchema.extend({
  tri: z.enum(["recent", "note"]).default("recent"),
});

export type ListerAvisParams = z.infer<typeof listerAvisSchema>;


// Paramètres de POST /api/films/[id]/avis (doc API, section 6.3)
export const creerAvisSchema = z.object({
  note: z.number().min(0.5).max(5).multipleOf(0.5),
  critique: z.string().max(2000).optional()
});

export type CreerAvisParams = z.infer<typeof creerAvisSchema>;