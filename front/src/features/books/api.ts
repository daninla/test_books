import api from "@/shared/api/axios";
import { bookSchema, paginatedBooksSchema, paginatedMyBooksSchema } from "./schemas";
import type { BookListParams, CreateBookInput } from "./types";

export const getBooks = async (params: BookListParams) => {
  const { data } = await api.get("/books", { params });
  return paginatedBooksSchema.parse(data);
};

export const getBook = async (id: number) => {
  const { data } = await api.get(`/books/${id}`);
  return bookSchema.parse(data);
};

export const getMyBooks = async (params: Pick<BookListParams, "page" | "limit">) => {
  const { data } = await api.get("/me/books", { params });
  return paginatedMyBooksSchema.parse(data);
};

export const createMyBook = async (input: CreateBookInput) => {
  const formData = new FormData();
  formData.append("name", input.name);
  formData.append("author", input.author);
  if (input.photo) formData.append("photo", input.photo);
  else if (input.photoUrl) formData.append("photoUrl", input.photoUrl);

  const { data } = await api.post("/me/books", formData);
  return data;
};

export const deleteMyBook = async (id: number) => {
  await api.delete(`/me/books/${id}`);
};

export const resolveBookPhotoUrl = (photoUrl: string | null): string | null => {
  if (!photoUrl) {
    return null;
  }

  if (/^https?:\/\//i.test(photoUrl)) {
    return photoUrl;
  }

  const apiBaseUrl = api.defaults.baseURL ?? "http://localhost:5000/api";
  return new URL(photoUrl, apiBaseUrl).toString();
};
