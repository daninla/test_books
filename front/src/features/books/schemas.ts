import { z } from "zod";

export const bookSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  author: z.string(),
  photoUrl: z.string().nullable(),
  owner: z.object({
    id: z.number().int().positive(),
    name: z.string(),
  }),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const paginatedBooksSchema = z.object({
  books: z.array(bookSchema),
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    totalItems: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
  }),
});

export const myBookSchema = bookSchema.omit({ owner: true });

export const paginatedMyBooksSchema = paginatedBooksSchema.extend({
  books: z.array(myBookSchema),
});

export type BookResponse = z.infer<typeof bookSchema>;
export type PaginatedBooksResponse = z.infer<typeof paginatedBooksSchema>;
export type MyBookResponse = z.infer<typeof myBookSchema>;
