"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { Alert, Avatar, Button, Container, Paper, Stack, TextField, Typography } from "@mui/material";
import AuthGuard from "@/features/auth/components/AuthGuard";
import { useExchangeRequests } from "@/features/exchange/hooks";
import { formatBookCount } from "@/shared/utils/formatBookCount";
import { profileFormSchema, type ProfileFormInput } from "../schemas";
import { useProfile, useUpdateProfile } from "../hooks";

function ProfileContent() {
  const profileQuery = useProfile();
  const updateMutation = useUpdateProfile();
  const requestsQuery = useExchangeRequests("received", { page: 1, limit: 100 });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileFormInput>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: "", email: "", avatarUrl: "" },
  });

  useEffect(() => {
    if (!profileQuery.data) return;
    reset({
      name: profileQuery.data.user.name,
      email: profileQuery.data.user.email,
      avatarUrl: profileQuery.data.user.avatarUrl ?? "",
    });
  }, [profileQuery.data, reset]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateMutation.mutateAsync({ ...values, avatarUrl: values.avatarUrl || null });
    } catch {
      // The mutation error is displayed in the form.
    }
  });

  if (profileQuery.isPending) return <Container maxWidth="sm" sx={{ py: 8 }}>Завантажуємо профіль…</Container>;
  if (profileQuery.isError) return <Container maxWidth="sm" sx={{ py: 8 }}><Alert severity="error">{profileQuery.error.message || "Не вдалося завантажити профіль."}</Alert></Container>;

  const profile = profileQuery.data;
  const pendingRequests = requestsQuery.data?.requests.filter((request) => request.status === "pending").length ?? 0;

  return (
    <Container component="main" maxWidth="sm" sx={{ py: { xs: 4, md: 7 } }}>
      <Stack spacing={3}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar src={profile.user.avatarUrl ?? undefined} alt={profile.user.name} sx={{ width: 64, height: 64 }}>{profile.user.name.slice(0, 1).toUpperCase()}</Avatar>
          <div>
            <Typography component="h1" variant="h3" fontWeight={700}>Мій профіль</Typography>
            <Typography color="text.secondary">У вашій бібліотеці {formatBookCount(profile.bookCount)}.</Typography>
          </div>
        </Stack>
        <Paper component="form" variant="outlined" onSubmit={onSubmit} sx={{ p: 3, borderRadius: 3 }}>
          <Stack spacing={2}>
            <TextField label="Ім’я" required {...register("name")} error={Boolean(errors.name)} helperText={errors.name?.message} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="Електронна адреса" type="email" required {...register("email")} error={Boolean(errors.email)} helperText={errors.email?.message} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="Посилання на аватар" {...register("avatarUrl")} error={Boolean(errors.avatarUrl)} helperText={errors.avatarUrl?.message ?? "Залиште порожнім, щоб прибрати аватар."} slotProps={{ inputLabel: { shrink: true } }} />
            {updateMutation.isError && <Alert severity="error">{updateMutation.error.message || "Не вдалося зберегти профіль."}</Alert>}
            {updateMutation.isSuccess && <Alert severity="success">Профіль збережено.</Alert>}
            <Button type="submit" variant="contained" disabled={updateMutation.isPending}>{updateMutation.isPending ? "Зберігаємо…" : "Зберегти зміни"}</Button>
          </Stack>
        </Paper>
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
          <Stack spacing={1.5}>
            <Typography component="h2" variant="h6" fontWeight={700}>Запити на обмін</Typography>
            <Typography color="text.secondary">{requestsQuery.isError ? "Не вдалося перевірити нові запити." : pendingRequests ? `Очікують на вашу відповідь: ${pendingRequests}.` : "Немає запитів, що очікують на відповідь."}</Typography>
            <Button component={Link} href="/me/exchange-requests" sx={{ alignSelf: "flex-start" }}>Переглянути запити</Button>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}

export default function ProfilePage() {
  return <AuthGuard><ProfileContent /></AuthGuard>;
}
