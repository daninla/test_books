export type Book = {
  id: number;
  name: string;
  author: string;
  photoUrl: string | null;
  owner: {
    id: number;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
};

export type BookPagination = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export type PaginatedBooks = {
  books: Book[];
  pagination: BookPagination;
};

export type BookListParams = {
  page: number;
  limit: number;
  search?: string;
  sort?: "asc" | "desc";
};

export type MyBook = Omit<Book, "owner">;

export type PaginatedMyBooks = Omit<PaginatedBooks, "books"> & {
  books: MyBook[];
};

export type CreateBookInput = {
  name: string;
  author: string;
  photoUrl?: string;
  photo?: File;
};
