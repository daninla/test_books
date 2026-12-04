"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Alert,
  Box,
  Button,
  Container,
  Link as MuiLink,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { loginSchema, type LoginInput } from "../schemas";
import { useLogin } from "../hooks";

export default function LoginForm({
  sessionExpired = false,
  passwordReset = false,
}: { sessionExpired?: boolean; passwordReset?: boolean }) {
  const router = useRouter();
  const loginMutation = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (values) => {
    await loginMutation.mutateAsync(values);
    router.replace("/books");
  });

  return (
    <Container component="main" maxWidth="xs" sx={{ py: { xs: 6, sm: 10 } }}>
      <Paper elevation={2} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 3 }}>
        <Stack component="form" spacing={2.5} onSubmit={onSubmit} noValidate>
          <Box>
            <Typography component="h1" variant="h4" fontWeight={700}>
              Вхід
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Увійдіть, щоб керувати книгами та запитами на обмін.
            </Typography>
          </Box>

          {sessionExpired && <Alert severity="info">Сесія завершилася. Увійдіть, щоб продовжити роботу.</Alert>}
          {passwordReset && <Alert severity="success">Пароль змінено. Увійдіть із новим паролем.</Alert>}

          {loginMutation.isError && (
            <Alert severity="error">{loginMutation.error.message}</Alert>
          )}

          <TextField
            label="Електронна адреса"
            type="email"
            autoComplete="email"
            autoFocus
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            {...register("email")}
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
          />
          <TextField
            label="Пароль"
            type="password"
            autoComplete="current-password"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            {...register("password")}
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={isSubmitting || loginMutation.isPending}
          >
            {loginMutation.isPending ? "Вхід…" : "Увійти"}
          </Button>
          <Typography variant="body2" textAlign="center">
            <MuiLink component={Link} href="/forgot-password" underline="hover">
              Забули пароль?
            </MuiLink>
          </Typography>
          <Typography variant="body2" textAlign="center">
            Ще не маєте облікового запису?{" "}
            <MuiLink component={Link} href="/register" underline="hover">
              Зареєструватися
            </MuiLink>
          </Typography>
        </Stack>
      </Paper>
    </Container>
  );
}
