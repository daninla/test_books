"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Pagination,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AuthGuard from "@/features/auth/components/AuthGuard";
import { useDeleteBook, useMyBooks } from "../hooks";
import { resolveBookPhotoUrl } from "../api";
import AddBookForm from "./AddBookForm";
import { formatBookCount } from "@/shared/utils/formatBookCount";

const PAGE_SIZE = 12;

function MyBooksContent() {
  const [page, setPage] = useState(1);
  const [bookToDelete, setBookToDelete] = useState<{ id: number; name: string } | null>(null);
  const booksQuery = useMyBooks({ page, limit: PAGE_SIZE });
  const deleteBook = useDeleteBook();
  const books = booksQuery.data?.books ?? [];

  const confirmDelete = async () => {
    if (!bookToDelete) return;
    try {
      await deleteBook.mutateAsync(bookToDelete.id);
      setBookToDelete(null);
      if (books.length === 1 && page > 1) setPage((current) => current - 1);
    } catch {
      // The error is shown in the page alert below.
    }
  };

  return (
    <Container component="main" maxWidth="lg" sx={{ py: { xs: 4, md: 7 } }}>
      <Stack spacing={4}>
        <Box>
          <Typography component="h1" variant="h3" fontWeight={700}>Мої книги</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>Керуйте книгами, якими готові поділитися.</Typography>
        </Box>
        <AddBookForm />
        {booksQuery.isError && <Alert severity="error">{booksQuery.error.message || "Не вдалося завантажити ваші книги."}</Alert>}
        {deleteBook.isError && <Alert severity="error">{deleteBook.error.message || "Не вдалося видалити книгу."}</Alert>}
        {booksQuery.isPending ? (
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))", gap: 3 }}>
            {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} variant="rounded" sx={{ aspectRatio: "3 / 4" }} />)}
          </Box>
        ) : books.length ? (
          <>
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))", gap: 3 }}>
              {books.map((book) => (
                <Box key={book.id} sx={{ border: 1, borderColor: "divider", borderRadius: 3, overflow: "hidden" }}>
                  <Box component="img" src={resolveBookPhotoUrl(book.photoUrl) ?? "/covers/default-book.svg"} alt={`Обкладинка книги «${book.name}»`} sx={{ display: "block", width: "100%", aspectRatio: "3 / 4", objectFit: "cover" }} />
                  <Stack spacing={1} sx={{ p: 2 }}>
                    <Typography component="h2" variant="h6" fontWeight={600}>{book.name}</Typography>
                    <Typography color="text.secondary">{book.author}</Typography>
                    <Button color="error" startIcon={<DeleteOutlineIcon />} onClick={() => setBookToDelete({ id: book.id, name: book.name })} sx={{ alignSelf: "flex-start" }}>Видалити</Button>
                  </Stack>
                </Box>
              ))}
            </Box>
            {(booksQuery.data?.pagination.totalPages ?? 0) > 1 && <Pagination aria-label="Сторінки моїх книг" page={page} count={booksQuery.data?.pagination.totalPages ?? 1} onChange={(_event, nextPage) => setPage(nextPage)} sx={{ alignSelf: "center" }} />}
            <Typography variant="body2" color="text.secondary" textAlign="center">
              Сторінка {page} із {Math.max(booksQuery.data?.pagination.totalPages ?? 0, 1)} · на сторінці {formatBookCount(books.length)} · усього {formatBookCount(booksQuery.data?.pagination.totalItems ?? 0)}
            </Typography>
          </>
        ) : !booksQuery.isError ? <>
          <Alert severity="info">Ви ще не додали жодної книги.</Alert>
          <Typography variant="body2" color="text.secondary" textAlign="center">Сторінка 1 із 1 · на сторінці {formatBookCount(0)} · усього {formatBookCount(0)}</Typography>
        </> : null}
      </Stack>
      <Dialog open={Boolean(bookToDelete)} onClose={() => setBookToDelete(null)}>
        <DialogTitle>Видалити книгу?</DialogTitle>
        <DialogContent>Книгу «{bookToDelete?.name}» буде видалено з каталогу.</DialogContent>
        <DialogActions>
          <Button onClick={() => setBookToDelete(null)} disabled={deleteBook.isPending}>Скасувати</Button>
          <Button color="error" variant="contained" onClick={confirmDelete} disabled={deleteBook.isPending}>Видалити</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default function MyBooksPage() {
  return <AuthGuard><MyBooksContent /></AuthGuard>;
}
