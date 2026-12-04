"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormGroup,
  Stack,
  Typography,
} from "@mui/material";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { useAuthStore } from "@/features/auth/store";
import { useMyBooks } from "@/features/books/hooks";
import { useCreateExchangeRequest } from "../hooks";

type ExchangeButtonProps = { requestedBookId: number; ownerId: number };

type RequestFormProps = ExchangeButtonProps & {
  onClose: () => void;
  onSent: (notificationSent: boolean) => void;
};

function RequestForm({ requestedBookId, onClose, onSent }: RequestFormProps) {
  const [selectedBookIds, setSelectedBookIds] = useState<number[]>([]);
  const myBooksQuery = useMyBooks({ page: 1, limit: 100 });
  const createRequest = useCreateExchangeRequest();
  const myBooks = myBooksQuery.data?.books ?? [];

  const toggleBook = (bookId: number) => {
    setSelectedBookIds((selected) =>
      selected.includes(bookId)
        ? selected.filter((id) => id !== bookId)
        : [...selected, bookId],
    );
  };

  const submit = async () => {
    try {
      const result = await createRequest.mutateAsync({
        requestedBookId,
        offeredBookIds: selectedBookIds,
      });
      onSent(result.notificationSent);
    } catch {
      // The mutation error is rendered in the dialog.
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Запропонувати обмін</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography color="text.secondary">Оберіть зі своїх книг ті, які готові запропонувати власнику.</Typography>
          {myBooksQuery.isError && <Alert severity="error">{myBooksQuery.error.message || "Не вдалося завантажити ваші книги."}</Alert>}
          {myBooksQuery.isPending && <Typography>Завантажуємо ваші книги…</Typography>}
          {!myBooksQuery.isPending && !myBooksQuery.isError && myBooks.length === 0 && (
            <Alert severity="info">
              Спочатку додайте книгу для обміну в розділі <Link href="/me/books">«Мої книги»</Link>.
            </Alert>
          )}
          {myBooks.length > 0 && (
            <FormGroup>
              {myBooks.map((book) => (
                <FormControlLabel
                  key={book.id}
                  control={<Checkbox checked={selectedBookIds.includes(book.id)} onChange={() => toggleBook(book.id)} />}
                  label={`${book.name} — ${book.author}`}
                />
              ))}
            </FormGroup>
          )}
          {createRequest.isError && <Alert severity="error">{createRequest.error.message || "Не вдалося надіслати запит на обмін."}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={createRequest.isPending}>Скасувати</Button>
        <Button
          variant="contained"
          onClick={submit}
          disabled={selectedBookIds.length === 0 || createRequest.isPending || myBooksQuery.isPending}
        >
          {createRequest.isPending ? "Надсилаємо…" : "Надіслати запит"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function ExchangeButton({ requestedBookId, ownerId }: ExchangeButtonProps) {
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const [isOpen, setIsOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "warning"; message: string } | null>(null);

  if (!hasHydrated) return null;
  if (!user) {
    return <Button component={Link} href="/login" variant="contained" startIcon={<SwapHorizIcon />}>Увійдіть, щоб запропонувати обмін</Button>;
  }
  if (user.id === ownerId) {
    return <Alert severity="info">Це ваша книга — запросити обмін не можна.</Alert>;
  }

  return (
    <Stack spacing={1.5} alignItems="flex-start">
      <Button variant="contained" startIcon={<SwapHorizIcon />} onClick={() => setIsOpen(true)}>
        Запросити обмін
      </Button>
      {notice && <Alert severity={notice.type}>{notice.message}</Alert>}
      {isOpen && (
        <RequestForm
          requestedBookId={requestedBookId}
          ownerId={ownerId}
          onClose={() => setIsOpen(false)}
          onSent={(notificationSent) => {
            setIsOpen(false);
            setNotice(notificationSent
              ? { type: "success", message: "Запит надіслано, власнику книги відправлено листа." }
              : { type: "warning", message: "Запит збережено, але лист власнику надіслати не вдалося." });
          }}
        />
      )}
    </Stack>
  );
}
