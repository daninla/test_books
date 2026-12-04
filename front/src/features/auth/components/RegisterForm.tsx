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
import { registerSchema, type RegisterInput } from "../schemas";
import { useRegister } from "../hooks";

export default function RegisterForm() {
  const router = useRouter();
  const registerMutation = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const onSubmit = handleSubmit(async (values) => {
    await registerMutation.mutateAsync(values);
    router.replace("/books");
  });

  return (
    <Container component="main" maxWidth="xs" sx={{ py: { xs: 6, sm: 10 } }}>
      <Paper elevation={2} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 3 }}>
        <Stack component="form" spacing={2.5} onSubmit={onSubmit} noValidate>
          <Box>
            <Typography component="h1" variant="h4" fontWeight={700}>
              Створити обліковий запис
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Зареєструйтеся, щоб додавати книги та пропонувати обмін.
            </Typography>
          </Box>

          {registerMutation.isError && (
            <Alert severity="error">{registerMutation.error.message}</Alert>
          )}

          <TextField
            label="Ім’я"
            autoComplete="name"
            autoFocus
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            {...register("name")}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
          />
          <TextField
            label="Електронна адреса"
            type="email"
            autoComplete="email"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            {...register("email")}
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
          />
          <TextField
            label="Пароль"
            type="password"
            autoComplete="new-password"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            {...register("password")}
            error={Boolean(errors.password)}
            helperText={errors.password?.message ?? "Щонайменше 8 символів"}
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={isSubmitting || registerMutation.isPending}
          >
            {registerMutation.isPending ? "Створюємо обліковий запис…" : "Зареєструватися"}
          </Button>
          <Typography variant="body2" textAlign="center">
            Уже маєте обліковий запис?{" "}
            <MuiLink component={Link} href="/login" underline="hover">
              Увійти
            </MuiLink>
          </Typography>
        </Stack>
      </Paper>
    </Container>
  );
}
