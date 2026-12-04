"use client";

import Link from "next/link";
import { Button, Container, Paper, Stack, Typography } from "@mui/material";
import { useAuthStore } from "@/features/auth/store";

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  return (
    <Container component="main" maxWidth="sm" sx={{ py: 10 }}>
      <Paper elevation={2} sx={{ p: { xs: 3, sm: 5 }, textAlign: "center" }}>
        <Typography component="h1" variant="h3" gutterBottom>
          Обмін книжками
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Знаходьте книги інших читачів, додавайте власні та пропонуйте обмін.
        </Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center">
          <Button component={Link} href="/books" variant="contained">Переглянути каталог</Button>
          {hasHydrated && user ? (
            <Button component={Link} href="/me/books" variant="outlined">Кабінет · {user.name}</Button>
          ) : hasHydrated ? (
            <>
              <Button component={Link} href="/login" variant="outlined">Увійти</Button>
              <Button component={Link} href="/register" variant="text">Зареєструватися</Button>
            </>
          ) : null}
        </Stack>
      </Paper>
    </Container>
  );
}
