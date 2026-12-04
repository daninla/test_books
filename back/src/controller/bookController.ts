import type { RequestHandler } from "express";
import {
  createBook as createBookRecord,
  deleteBook as deleteBookRecord,
  deleteOwnedBook,
  getBookById as findBookById,
  listBooks as findBooks,
  listOwnedBooks,
} from "../services/bookService.js";
import type { BookSearchQuery } from "../utils/schemas/bookSchema.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listBooks: RequestHandler = asyncHandler(
  async (request, response) => {
    const { page, limit } = request.pagination!;
    const { search } = request.query as unknown as BookSearchQuery;

    const { sort } = request.query as unknown as BookSearchQuery;
    response.status(200).json(await findBooks({ page, limit, search, sort }));
  },
);

export const getBook: RequestHandler = asyncHandler(
  async (request, response) => {
    response.status(200).json(await findBookById(Number(request.params.id)));
  },
);

export const listMyBooks: RequestHandler = asyncHandler(
  async (request, response) => {
    const { page, limit } = request.pagination!;
    response
      .status(200)
      .json(await listOwnedBooks(request.user!.id, page, limit));
  },
);

export const createMyBook: RequestHandler = asyncHandler(
  async (request, response) => {
    const book = await createBookRecord(
      request.user!.id,
      request.body,
      request.file,
    );
    response.status(201).json(book);
  },
);

export const deleteMyBook: RequestHandler = asyncHandler(
  async (request, response) => {
    await deleteOwnedBook(request.user!.id, Number(request.params.id));
    response.status(204).end();
  },
);

export const adminDeleteBook: RequestHandler = asyncHandler(
  async (request, response) => {
    await deleteBookRecord(Number(request.params.id));
    response.status(204).end();
  },
);
