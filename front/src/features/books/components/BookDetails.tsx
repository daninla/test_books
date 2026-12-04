"use client";

import Link from "next/link";
import {
  Alert,
  Box,
  Button,
  Container,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { resolveBookPhotoUrl } from "../api";
import { useBook } from "../hooks";
import ExchangeButton from "@/features/exchange/components/ExchangeButton";

type BookDetailsProps = {
  bookId: number;
};

export default function BookDetails({ bookId }: BookDetailsProps) {
  const bookQuery = useBook(bookId);

  if (bookQuery.isPending) {
    return (
      <Container component="main" maxWidth="md" sx={{ py: 6 }}>
        <Skeleton variant="rounded" height={420} />
      </Container>
    );
  }

  if (bookQuery.isError) {
    return (
      <Container component="main" maxWidth="md" sx={{ py: 6 }}>
        <Stack spacing={2}>
          <Alert severity="error">
            {bookQuery.error.message || "Не вдалося завантажити книгу."}
          </Alert>
          <Button component={Link} href="/books" sx={{ alignSelf: "flex-start" }}>
            Повернутися до каталогу
          </Button>
        </Stack>
      </Container>
    );
  }

  const book = bookQuery.data;
  const photoUrl = resolveBookPhotoUrl(book.photoUrl);

  return (
    <Container component="main" maxWidth="md" sx={{ py: { xs: 4, md: 7 } }}>
      <Stack spacing={3}>
        <Button component={Link} href="/books" sx={{ alignSelf: "flex-start" }}>
          Назад до каталогу
        </Button>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "minmax(220px, 320px) 1fr" },
            gap: { xs: 3, sm: 5 },
            alignItems: "start",
          }}
        >
          {photoUrl ? (
            <Box
              component="img"
              src={photoUrl}
              alt={`Обкладинка книги «${book.name}»`}
              sx={{ width: "100%", aspectRatio: "3 / 4", objectFit: "cover", borderRadius: 3 }}
            />
          ) : (
            <Box component="img" src="/covers/default-book.svg" alt={`Обкладинка книги «${book.name}»`} sx={{ width: "100%", aspectRatio: "3 / 4", objectFit: "cover", borderRadius: 3 }} />
          )}
          <Stack spacing={2}>
            <Typography component="h1" variant="h3" fontWeight={700}>
              {book.name}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              {book.author}
            </Typography>
            <Typography>
              Власник: <strong>{book.owner.name}</strong>
            </Typography>
            <ExchangeButton requestedBookId={book.id} ownerId={book.owner.id} />
          </Stack>
        </Box>
      </Stack>
    </Container>
  );
}
