import { z } from "zod";

// Define the postSchema with validation rules
export const postSchema = z.object({
  title: z
    .string()
    .min(3, { message: "Title must be at least 3 characters long" })
    .max(100, { message: "Title cannot exceed 100 characters" })
    .trim(), // Remove leading/trailing whitespace
  content: z
    .string()
    .min(10, { message: "Content must be at least 10 characters long" })
    .max(5000, { message: "Content cannot exceed 5000 characters" })
    .trim(),
  authorId: z.string({ message: "author id required!" }), // Assuming authorId is a UUID (common with Prisma)
  published: z.boolean().optional().default(false), // Optional, defaults to false if not provided
  tags: z.array(z.string().min(1, { message: "Each tag must be a non-empty string" })).optional(), // Optional array of tags
  imageUrl: z.string().url({ message: "Image URL must be a valid URL" }).optional(), // Optional image URL
});

// TypeScript type for the Post (inferred from the schema)
export type Post = z.infer<typeof postSchema>;
