import { z } from "zod";

export const RoleSchema = z.object({
  name: z.string({ message: "Name required" }).max(255),
  description: z.string().nullable().optional(),
  isActive: z.boolean(),
  slug: z.string(),
});
