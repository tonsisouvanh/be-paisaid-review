import { z } from "zod";

export const TagSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }).max(50),
});

export const TagQuerySchema = z.object({
  q: z.string().optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  sortBy: z.string().optional(),
  sortDir: z.enum(["asc", "desc"]).optional(),
});
