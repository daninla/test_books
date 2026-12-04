"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Container,
  Pagination,
  Skeleton,
  Stack,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import BookCard from "./BookCard";
import { useBooks } from "../hooks";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { formatBookCount } from "@/shared/utils/formatBookCount";

const PAGE_SIZE = 12;

export default function BooksCatalog() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<"asc" | "desc">("asc");
  const debouncedSearch = useDebounce(search.trim(), 300);
  const booksQuery = useBooks({
    page,
    limit: PAGE_SIZE,
    sort,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });

  const books = booksQuery.data?.books ?? [];
  const totalPages = booksQuery.data?.pagination.totalPages ?? 0;

  return (
    <Container component="main" maxWidth="lg" sx={{ py: { xs: 4, md: 7 } }}>
      <Stack spacing={3}>
        <Box>
          <Typography component="h1" variant="h3" fontWeight={700}>
            Каталог книг
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Знаходьте книги та переглядайте пропозиції інших читачів.
          </Typography>
        </Box>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="Пошук за назвою або автором"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            select
            label="Сортування"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as "asc" | "desc");
              setPage(1);
            }}
            sx={{ minWidth: { sm: 220 } }}
            slotProps={{ inputLabel: { shrink: true } }}
          >
            <MenuItem value="asc">За алфавітом: А—Я</MenuItem>
            <MenuItem value="desc">За алфавітом: Я—А</MenuItem>
          </TextField>
        </Stack>

        {booksQuery.isError && (
          <Alert severity="error">
            {booksQuery.error.message || "Не вдалося завантажити каталог книг."}
          </Alert>
        )}

        {booksQuery.isPending ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
              gap: 3,
            }}
          >
            {Array.from({ length: 8 }, (_, index) => (
              <Box key={index}>
                <Skeleton variant="rounded" sx={{ aspectRatio: "3 / 4" }} />
                <Skeleton width="70%" sx={{ mt: 1 }} />
                <Skeleton width="45%" />
              </Box>
            ))}
          </Box>
        ) : books.length > 0 ? (
          <>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
                gap: 3,
              }}
            >
              {books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </Box>
            {totalPages > 1 && (
              <Pagination
                aria-label="Сторінки каталогу книг"
                page={page}
                count={totalPages}
                onChange={(_event, nextPage) => setPage(nextPage)}
                sx={{ alignSelf: "center" }}
              />
            )}
            <Typography variant="body2" color="text.secondary" textAlign="center">
              Сторінка {page} із {Math.max(totalPages, 1)} · на сторінці {formatBookCount(books.length)} · усього {formatBookCount(booksQuery.data?.pagination.totalItems ?? 0)}
            </Typography>
          </>
        ) : (
          !booksQuery.isError && (
            <Alert severity="info">
              {debouncedSearch
                ? "За цим запитом книг не знайдено. Спробуйте змінити пошук."
                : "У каталозі поки немає книг."}
            </Alert>
          )
        )}
        {books.length === 0 && !booksQuery.isPending && !booksQuery.isError && (
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Сторінка 1 із 1 · на сторінці {formatBookCount(0)}
          </Typography>
        )}
      </Stack>
    </Container>
  );
}
