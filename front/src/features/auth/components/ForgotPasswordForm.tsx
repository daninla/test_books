"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { z } from "zod";
import { Alert, Button, Container, Link as MuiLink, Paper, Stack, TextField, Typography } from "@mui/material";
import { useForgotPassword } from "../hooks";

const emailSchema = z.string().trim().email("Вкажіть коректну електронну адресу.").toLowerCase();

export default function ForgotPasswordForm() {
  const forgotMutation = useForgotPassword();
  const [emailError, setEmailError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailError("");
    const email = String(new FormData(event.currentTarget).get("email") ?? "");
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setEmailError(result.error.issues[0]?.message ?? "Перевірте електронну адресу.");
      return;
    }
    try {
      await forgotMutation.mutateAsync(result.data);
    } catch {
      // The generic error avoids disclosing whether an account exists.
    }
  };

  return (
    <Container component="main" maxWidth="xs" sx={{ py: { xs: 6, sm: 10 } }}>
      <Paper component="form" elevation={2} onSubmit={submit} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 3 }}>
        <Stack spacing={2.5}>
          <div><Typography component="h1" variant="h4" fontWeight={700}>Відновлення пароля</Typography><Typography color="text.secondary" sx={{ mt: 1 }}>Вкажіть email — якщо акаунт існує, надішлемо посилання для зміни пароля.</Typography></div>
          {forgotMutation.isSuccess && <Alert severity="success">{forgotMutation.data.message}</Alert>}
          {forgotMutation.isError && <Alert severity="error">Не вдалося надіслати запит. Спробуйте пізніше.</Alert>}
          <TextField name="email" label="Електронна адреса" type="email" autoComplete="email" required error={Boolean(emailError)} helperText={emailError} slotProps={{ inputLabel: { shrink: true } }} />
          <Button type="submit" variant="contained" disabled={forgotMutation.isPending}>{forgotMutation.isPending ? "Надсилаємо…" : "Надіслати посилання"}</Button>
          <Typography variant="body2" textAlign="center"><MuiLink component={Link} href="/login">Повернутися до входу</MuiLink></Typography>
        </Stack>
      </Paper>
    </Container>
  );
}
