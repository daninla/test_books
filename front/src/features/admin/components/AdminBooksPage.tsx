"use client";

import { useState } from "react";
import Link from "next/link";
import AdminGuard from "@/features/auth/components/AdminGuard";
import { useBooks } from "@/features/books/hooks";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { formatBookCount } from "@/shared/utils/formatBookCount";
import { useDeleteAnyBook } from "../hooks";
import {
  Alert, Button, Container, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, Pagination, Paper, Skeleton, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

const PAGE_SIZE = 10;

function AdminBooksContent() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [bookToDelete, setBookToDelete] = useState<{ id: number; name: string } | null>(null);
  const debouncedSearch = useDebounce(search.trim(), 300);
  const booksQuery = useBooks({ page, limit: PAGE_SIZE, sort: "asc", ...(debouncedSearch ? { search: debouncedSearch } : {}) });
  const deleteBook = useDeleteAnyBook();
  const books = booksQuery.data?.books ?? [];

  const confirmDelete = async () => {
    if (!bookToDelete) return;
    try {
      await deleteBook.mutateAsync(bookToDelete.id);
      setBookToDelete(null);
      if (books.length === 1 && page > 1) setPage((current) => current - 1);
    } catch {
      // The server error is shown in the dialog.
    }
  };

  return (
    <Container component="main" maxWidth="lg" sx={{ py: { xs: 4, md: 7 } }}>
      <Stack spacing={3}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "stretch", sm: "center" }} gap={2}>
          <div>
            <Typography component="h1" variant="h3" fontWeight={700}>Книги</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>Адміністратор може видаляти книги будь-якого користувача.</Typography>
          </div>
          <Button component={Link} href="/admin" variant="outlined">Користувачі</Button>
        </Stack>
        <TextField label="Пошук за назвою або автором" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} slotProps={{ inputLabel: { shrink: true } }} />
        {booksQuery.isError && <Alert severity="error">{booksQuery.error.message || "Не вдалося завантажити книги."}</Alert>}
        {booksQuery.isPending ? <Stack spacing={1}>{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} variant="rounded" height={58} />)}</Stack> : books.length ? <>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead><TableRow><TableCell>Назва</TableCell><TableCell>Автор</TableCell><TableCell>Власник</TableCell><TableCell align="right">Дії</TableCell></TableRow></TableHead>
              <TableBody>{books.map((book) => <TableRow key={book.id} hover>
                <TableCell>{book.name}</TableCell><TableCell>{book.author}</TableCell><TableCell>{book.owner.name}</TableCell>
                <TableCell align="right"><Tooltip title="Видалити книгу"><IconButton aria-label={`Видалити книгу ${book.name}`} color="error" onClick={() => setBookToDelete({ id: book.id, name: book.name })}><DeleteOutlineIcon /></IconButton></Tooltip></TableCell>
              </TableRow>)}</TableBody>
            </Table>
          </TableContainer>
          {(booksQuery.data?.pagination.totalPages ?? 0) > 1 && <Pagination page={page} count={booksQuery.data?.pagination.totalPages ?? 1} onChange={(_event, nextPage) => setPage(nextPage)} sx={{ alignSelf: "center" }} />}
          <Typography variant="body2" color="text.secondary" textAlign="center">Сторінка {page} із {Math.max(booksQuery.data?.pagination.totalPages ?? 0, 1)} · на сторінці {formatBookCount(books.length)} · усього {formatBookCount(booksQuery.data?.pagination.totalItems ?? 0)}</Typography>
        </> : !booksQuery.isError ? <Alert severity="info">Книг не знайдено.</Alert> : null}
      </Stack>
      <Dialog open={Boolean(bookToDelete)} onClose={() => setBookToDelete(null)}>
        <DialogTitle>Видалити книгу?</DialogTitle>
        <DialogContent><Stack spacing={1}><Typography>Книгу «{bookToDelete?.name}» буде видалено.</Typography>{deleteBook.isError && <Alert severity="error">{deleteBook.error.message || "Не вдалося видалити книгу."}</Alert>}</Stack></DialogContent>
        <DialogActions>
          <Button onClick={() => setBookToDelete(null)} disabled={deleteBook.isPending}>Скасувати</Button>
          <Button color="error" variant="contained" onClick={confirmDelete} disabled={deleteBook.isPending}>Видалити</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default function AdminBooksPage() {
  return <AdminGuard><AdminBooksContent /></AdminGuard>;
}
