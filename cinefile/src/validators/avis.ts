import { z } from "zod";
import { paginationSchema } from "./commun";

// Paramètres de GET /api/films/[id]/avis (doc API, section 6.3)
export const listerAvisSchema = paginationSchema.extend({
  tri: z.enum(["recent", "note"]).default("recent"),
});

export type ListerAvisParams = z.infer<typeof listerAvisSchema>;
