import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createMyBook, deleteMyBook, getBook, getBooks, getMyBooks } from "./api";
import { bookQueryKeys } from "./queryKeys";
import type { BookListParams } from "./types";

export const useBooks = (params: BookListParams) =>
  useQuery({
    queryKey: bookQueryKeys.list(params),
    queryFn: () => getBooks(params),
    placeholderData: keepPreviousData,
  });

export const useBook = (id: number) =>
  useQuery({
    queryKey: bookQueryKeys.detail(id),
    queryFn: () => getBook(id),
    enabled: Number.isSafeInteger(id) && id > 0,
  });

export const useMyBooks = (params: Pick<BookListParams, "page" | "limit">) =>
  useQuery({
    queryKey: bookQueryKeys.myList(params),
    queryFn: () => getMyBooks(params),
    placeholderData: keepPreviousData,
  });

export const useAddBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMyBook,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookQueryKeys.all }),
  });
};

export const useDeleteBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMyBook,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookQueryKeys.all }),
  });
};
