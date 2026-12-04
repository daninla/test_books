"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Container,
  Pagination,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import BookCard from "./BookCard";
import { useBooks } from "../hooks";
import { useDebounce } from "@/shared/hooks/useDebounce";

const PAGE_SIZE = 12;

export default function BooksCatalog() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search.trim(), 300);
  const booksQuery = useBooks({
    page,
    limit: PAGE_SIZE,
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
                sx={{ alignSelf: "center", pt: 2 }}
              />
            )}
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
      </Stack>
    </Container>
  );
}
