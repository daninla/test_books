import { z } from "zod";

export const bookIdParamsSchema = z
  .object({
    id: z
      .string()
      .regex(/^[1-9]\d*$/, "Book ID must be a positive integer")
      .refine((id) => Number.isSafeInteger(Number(id)), "Book ID is too large"),
  })
  .strict();

export const bookSearchQuerySchema = z
  .object({
    search: z.string().trim().min(1).max(100).optional(),
  })
  .passthrough();

export const createBookSchema = z
  .object({
    name: z.string().trim().min(1).max(255),
    author: z.string().trim().min(1).max(255),
    photoUrl: z.string().url().nullable().optional(),
  })
  .strict();

export type BookSearchQuery = z.infer<typeof bookSearchQuerySchema>;
export type CreateBookInput = z.infer<typeof createBookSchema>;
