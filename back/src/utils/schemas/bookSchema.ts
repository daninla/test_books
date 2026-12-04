import { z } from "zod";

export const bookIdParamsSchema = z
  .object({
    id: z
      .string()
      .regex(/^[1-9]\d*$/, "ID книги має бути додатним цілим числом")
      .refine((id) => Number.isSafeInteger(Number(id)), "ID книги завеликий"),
  })
  .strict();

export const bookSearchQuerySchema = z
  .object({
    search: z.string().trim().min(1).max(100).optional(),
    sort: z.enum(["asc", "desc"]).default("asc"),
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
