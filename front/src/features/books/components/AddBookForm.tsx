"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import {
  Alert,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useAddBook } from "../hooks";

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const bookFormSchema = z.object({
  name: z.string().trim().min(1, "Вкажіть назву книги.").max(255),
  author: z.string().trim().min(1, "Вкажіть автора книги.").max(255),
  photoUrl: z.union([z.literal(""), z.string().url("Введіть коректне посилання на зображення.")]),
});

export default function AddBookForm() {
  const addBook = useAddBook();
  const [photo, setPhoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSuccess(false);
    const formData = new FormData(form);
    const parsed = bookFormSchema.safeParse({
      name: formData.get("name"),
      author: formData.get("author"),
      photoUrl: formData.get("photoUrl") || "",
    });

    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }

    if (photo && !ALLOWED_PHOTO_TYPES.includes(photo.type)) {
      setErrors({ photo: "Оберіть зображення у форматі JPEG, PNG або WebP." });
      return;
    }
    if (photo && photo.size > MAX_PHOTO_SIZE) {
      setErrors({ photo: "Розмір файлу не має перевищувати 5 МБ." });
      return;
    }
    if (photo && parsed.data.photoUrl) {
      setErrors({ photo: "Вкажіть посилання або завантажте файл — оберіть один варіант." });
      return;
    }

    setErrors({});
    try {
      await addBook.mutateAsync({
        name: parsed.data.name,
        author: parsed.data.author,
        ...(parsed.data.photoUrl ? { photoUrl: parsed.data.photoUrl } : {}),
        ...(photo ? { photo } : {}),
      });
      form.reset();
      setPhoto(null);
      setSuccess(true);
    } catch {
      // The API interceptor provides a readable message through the mutation error.
    }
  };

  return (
    <Paper component="form" variant="outlined" onSubmit={handleSubmit} sx={{ p: 3, borderRadius: 3 }}>
      <Stack spacing={2}>
        <Typography component="h2" variant="h5" fontWeight={700}>Додати книгу</Typography>
        <TextField name="name" label="Назва книги" required error={Boolean(errors.name)} helperText={errors.name} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField name="author" label="Автор" required error={Boolean(errors.author)} helperText={errors.author} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField name="photoUrl" label="Посилання на обкладинку (необов’язково)" error={Boolean(errors.photoUrl)} helperText={errors.photoUrl} slotProps={{ inputLabel: { shrink: true } }} />
        <Button component="label" variant="outlined" sx={{ alignSelf: "flex-start" }}>
          {photo ? `Файл: ${photo.name}` : "Або обрати файл обкладинки"}
          <input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { setPhoto(event.target.files?.[0] ?? null); setErrors((current) => ({ ...current, photo: "" })); }} />
        </Button>
        <Typography variant="caption" color="text.secondary">JPEG, PNG або WebP, до 5 МБ.</Typography>
        {errors.photo && <Alert severity="error">{errors.photo}</Alert>}
        {addBook.isError && <Alert severity="error">{addBook.error.message || "Не вдалося додати книгу."}</Alert>}
        {success && <Alert severity="success">Книгу додано до вашої бібліотеки.</Alert>}
        <Button type="submit" variant="contained" disabled={addBook.isPending}>
          {addBook.isPending ? "Додаємо…" : "Додати книгу"}
        </Button>
      </Stack>
    </Paper>
  );
}
