"use client";

import { useState, type FormEvent } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import { useCreateUser, useUpdateUser } from "../hooks";
import type { AdminUser } from "../schemas";
import { createAdminUserSchema, updateAdminUserSchema } from "../schemas";

type UserFormDialogProps = { user: AdminUser | null; onClose: () => void };

export default function UserFormDialog({ user, onClose }: UserFormDialogProps) {
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const [formError, setFormError] = useState("");
  const mutation = user ? updateMutation : createMutation;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    const values = new FormData(event.currentTarget);
    const input = {
      name: String(values.get("name") ?? ""),
      email: String(values.get("email") ?? ""),
      role: String(values.get("role") ?? "user"),
      password: String(values.get("password") ?? ""),
    };

    if (user) {
      const parsed = updateAdminUserSchema.safeParse({
        ...input,
        password: input.password || undefined,
      });
      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "Перевірте введені дані.");
        return;
      }
      try {
        await updateMutation.mutateAsync({ id: user.id, ...parsed.data });
        onClose();
      } catch {
        // The server message is shown below.
      }
      return;
    }

    const parsed = createAdminUserSchema.safeParse(input);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Перевірте введені дані.");
      return;
    }
    try {
      await createMutation.mutateAsync(parsed.data);
      onClose();
    } catch {
      // The server message is shown below.
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{user ? "Редагувати користувача" : "Додати користувача"}</DialogTitle>
      <Stack component="form" onSubmit={submit}>
        <DialogContent>
          <Stack spacing={2}>
            <TextField name="name" label="Ім’я" defaultValue={user?.name ?? ""} required slotProps={{ inputLabel: { shrink: true } }} />
            <TextField name="email" label="Електронна адреса" type="email" defaultValue={user?.email ?? ""} required slotProps={{ inputLabel: { shrink: true } }} />
            <TextField name="role" label="Роль" select defaultValue={user?.role ?? "user"}>
              <MenuItem value="user">Користувач</MenuItem>
              <MenuItem value="admin">Адміністратор</MenuItem>
            </TextField>
            <TextField
              name="password"
              label={user ? "Новий пароль (необов’язково)" : "Пароль"}
              type="password"
              required={!user}
              helperText={user ? "Залиште поле порожнім, щоб не змінювати пароль." : "Щонайменше 8 символів."}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            {formError && <Alert severity="error">{formError}</Alert>}
            {mutation.isError && <Alert severity="error">{mutation.error.message || "Не вдалося зберегти користувача."}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={mutation.isPending}>Скасувати</Button>
          <Button type="submit" variant="contained" disabled={mutation.isPending}>
            {mutation.isPending ? "Зберігаємо…" : "Зберегти"}
          </Button>
        </DialogActions>
      </Stack>
    </Dialog>
  );
}
