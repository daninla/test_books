"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Alert, Button, Container, Paper, Stack, TextField, Typography } from "@mui/material";
import { useResetPassword } from "../hooks";

const resetFormSchema = z.object({
  password: z.string().min(8, "Пароль має містити щонайменше 8 символів.").max(72),
  confirmation: z.string(),
}).refine((values) => values.password === values.confirmation, { path: ["confirmation"], message: "Паролі не збігаються." });

export default function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const resetMutation = useResetPassword();
  const [errors, setErrors] = useState<{ password?: string; confirmation?: string }>({});

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors({});
    const formData = new FormData(event.currentTarget);
    const result = resetFormSchema.safeParse({ password: String(formData.get("password") ?? ""), confirmation: String(formData.get("confirmation") ?? "") });
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    try {
      await resetMutation.mutateAsync({ token, password: result.data.password });
      router.replace("/login?passwordReset=1");
    } catch {
      // The API message is shown below.
    }
  };

  return (
    <Container component="main" maxWidth="xs" sx={{ py: { xs: 6, sm: 10 } }}>
      <Paper component="form" elevation={2} onSubmit={submit} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 3 }}>
        <Stack spacing={2.5}>
          <Typography component="h1" variant="h4" fontWeight={700}>Новий пароль</Typography>
          {!token && <Alert severity="error">У посиланні немає токена. Запросіть відновлення пароля ще раз.</Alert>}
          <TextField name="password" label="Новий пароль" type="password" autoComplete="new-password" required error={Boolean(errors.password)} helperText={errors.password ?? "Щонайменше 8 символів."} slotProps={{ inputLabel: { shrink: true } }} />
          <TextField name="confirmation" label="Повторіть пароль" type="password" autoComplete="new-password" required error={Boolean(errors.confirmation)} helperText={errors.confirmation} slotProps={{ inputLabel: { shrink: true } }} />
          {resetMutation.isError && <Alert severity="error">{resetMutation.error.message || "Посилання недійсне або застаріло. Запросіть нове."}</Alert>}
          <Button type="submit" variant="contained" disabled={!token || resetMutation.isPending}>{resetMutation.isPending ? "Зберігаємо…" : "Змінити пароль"}</Button>
        </Stack>
      </Paper>
    </Container>
  );
}
