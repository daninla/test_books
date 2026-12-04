import createHttpError from "http-errors";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { col, fn, Op, type WhereOptions } from "sequelize";
import { Book, User } from "../db/models/index.js";
import type { CreateBookInput } from "../utils/schemas/bookSchema.js";

const ownerPreview = {
  model: User,
  as: "owner",
  attributes: ["id", "name"],
};

export interface ListBooksInput {
  page: number;
  limit: number;
  search?: string;
  sort: "asc" | "desc";
}

export const listBooks = async ({ page, limit, search, sort }: ListBooksInput) => {
  const where: WhereOptions = search
    ? {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { author: { [Op.iLike]: `%${search}%` } },
        ],
      }
    : {};

  const { count, rows } = await Book.findAndCountAll({
    where,
    include: [ownerPreview],
    order: [
      [fn("LOWER", col("Book.name")), sort.toUpperCase()],
      ["id", "ASC"],
    ],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    books: rows,
    pagination: {
      page,
      limit,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
    },
  };
};

export const getBookById = async (id: number) => {
  const book = await Book.findByPk(id, { include: [ownerPreview] });

  if (!book) {
    throw createHttpError(404, "Книгу не знайдено");
  }

  return book;
};

export const listOwnedBooks = async (
  ownerId: number,
  page: number,
  limit: number,
) => {
  const { count, rows } = await Book.findAndCountAll({
    where: { ownerId },
    order: [
      [fn("LOWER", col("Book.name")), "ASC"],
      ["id", "ASC"],
    ],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    books: rows,
    pagination: {
      page,
      limit,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const imageExtensionByMimeType: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const saveBookPhoto = async (
  photo: Express.Multer.File,
): Promise<{ photoUrl: string; filePath: string }> => {
  const uploadsDirectory = resolve(process.cwd(), "uploads", "books");
  const extension = imageExtensionByMimeType[photo.mimetype];

  if (!extension) {
    throw createHttpError(400, "Формат зображення обкладинки не підтримується");
  }

  await mkdir(uploadsDirectory, { recursive: true });

  const filename = `${randomUUID()}${extension}`;
  const filePath = join(uploadsDirectory, filename);
  await writeFile(filePath, photo.buffer, { flag: "wx" });

  return {
    photoUrl: `/uploads/books/${filename}`,
    filePath,
  };
};

const removeStoredBookPhoto = async (photoUrl: string | null): Promise<void> => {
  const uploadsPrefix = "/uploads/books/";

  if (!photoUrl?.startsWith(uploadsPrefix)) {
    return;
  }

  const filename = photoUrl.slice(uploadsPrefix.length);

  if (!filename || basename(filename) !== filename) {
    return;
  }

  await rm(resolve(process.cwd(), "uploads", "books", filename), {
    force: true,
  });
};

export const createBook = async (
  ownerId: number,
  input: CreateBookInput,
  photo?: Express.Multer.File,
) => {
  const savedPhoto = photo ? await saveBookPhoto(photo) : null;

  try {
    return await Book.create({
      name: input.name,
      author: input.author,
      photoUrl: savedPhoto?.photoUrl ?? input.photoUrl ?? null,
      ownerId,
    });
  } catch (error) {
    if (savedPhoto) {
      await rm(savedPhoto.filePath, { force: true });
    }

    throw error;
  }
};

export const deleteOwnedBook = async (
  ownerId: number,
  bookId: number,
): Promise<void> => {
  const book = await Book.findOne({ where: { id: bookId, ownerId } });

  if (!book) {
    throw createHttpError(404, "Книгу не знайдено");
  }

  await book.destroy();
  await removeStoredBookPhoto(book.photoUrl);
};

export const deleteBook = async (bookId: number): Promise<void> => {
  const book = await Book.findByPk(bookId);

  if (!book) {
    throw createHttpError(404, "Книгу не знайдено");
  }

  await book.destroy();
  await removeStoredBookPhoto(book.photoUrl);
};
