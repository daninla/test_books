"use client";

import { useState } from "react";
import AuthGuard from "@/features/auth/components/AuthGuard";
import { useAuthStore } from "@/features/auth/store";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Pagination,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { useExchangeRequests } from "../hooks";
import { useUpdateExchangeRequest } from "../hooks";
import type { ExchangeRequest, ExchangeRequestStatus } from "../schemas";

const PAGE_SIZE = 10;
const STATUS_LABELS: Record<ExchangeRequestStatus, string> = {
  pending: "Очікує на відповідь",
  accepted: "Прийнято",
  rejected: "Відхилено",
  cancelled: "Скасовано",
};
const STATUS_COLORS: Record<ExchangeRequestStatus, "default" | "success" | "error" | "warning"> = {
  pending: "warning",
  accepted: "success",
  rejected: "error",
  cancelled: "default",
};

function RequestCard({ request, direction }: { request: ExchangeRequest; direction: "sent" | "received" }) {
  const updateRequest = useUpdateExchangeRequest();
  const otherPerson = direction === "received" ? request.sender : request.recipient;
  const canRespond = direction === "received" && request.status === "pending";
  const canCancel = direction === "sent" && request.status === "pending";

  const changeStatus = (status: "accepted" | "rejected" | "cancelled") =>
    updateRequest.mutate({ id: request.id, status });

  return (
    <Card variant="outlined" sx={{ borderRadius: 3 }}>
      <CardContent>
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2}>
            <Typography component="h2" variant="h6" fontWeight={700}>Книга: {request.requestedBook.name}</Typography>
            <Chip size="small" color={STATUS_COLORS[request.status]} label={STATUS_LABELS[request.status]} />
          </Stack>
          <Typography color="text.secondary">
            {direction === "received" ? "Відправник" : "Власник книги"}: {otherPerson.name} ({otherPerson.email})
          </Typography>
          <Typography fontWeight={600}>Пропонують для обміну:</Typography>
          <Box component="ul" sx={{ my: 0, pl: 3 }}>
            {request.offeredBooks.map((book) => <li key={book.id}>{book.name} — {book.author}</li>)}
          </Box>
          <Typography variant="caption" color="text.secondary">
            {new Intl.DateTimeFormat("uk-UA", { dateStyle: "medium", timeStyle: "short" }).format(new Date(request.createdAt))}
          </Typography>
          {updateRequest.isError && updateRequest.variables?.id === request.id && (
            <Alert severity="error">{updateRequest.error.message || "Не вдалося оновити статус запиту."}</Alert>
          )}
          {(canRespond || canCancel) && (
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {canRespond && <>
                <Button variant="contained" onClick={() => changeStatus("accepted")} disabled={updateRequest.isPending}>Прийняти</Button>
                <Button color="error" onClick={() => changeStatus("rejected")} disabled={updateRequest.isPending}>Відхилити</Button>
              </>}
              {canCancel && <Button color="inherit" onClick={() => changeStatus("cancelled")} disabled={updateRequest.isPending}>Скасувати запит</Button>}
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

function ExchangeRequestsContent() {
  const user = useAuthStore((state) => state.user);
  const [direction, setDirection] = useState<"received" | "sent">("received");
  const [page, setPage] = useState(1);
  const requestsQuery = useExchangeRequests(direction, { page, limit: PAGE_SIZE });
  const requests = requestsQuery.data?.requests ?? [];

  return (
    <Container component="main" maxWidth="md" sx={{ py: { xs: 4, md: 7 } }}>
      <Stack spacing={3}>
        <Box>
          <Typography component="h1" variant="h3" fontWeight={700}>Запити на обмін</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>Переглядайте пропозиції та відповіді на ваші запити.</Typography>
        </Box>
        <Tabs value={direction} onChange={(_event, value: "received" | "sent") => { setDirection(value); setPage(1); }} aria-label="Тип запитів на обмін">
          <Tab value="received" label="Отримані" />
          <Tab value="sent" label="Надіслані" />
        </Tabs>
        {requestsQuery.isError && <Alert severity="error">{requestsQuery.error.message || "Не вдалося завантажити запити."}</Alert>}
        {requestsQuery.isPending ? (
          <Stack spacing={2}>{Array.from({ length: 3 }, (_, index) => <Skeleton key={index} variant="rounded" height={180} />)}</Stack>
        ) : requests.length > 0 ? (
          <>
            <Stack spacing={2}>
              {requests.map((request) => <RequestCard key={request.id} request={request} direction={direction} />)}
            </Stack>
            {(requestsQuery.data?.pagination.totalPages ?? 0) > 1 && (
              <Pagination page={page} count={requestsQuery.data?.pagination.totalPages ?? 1} onChange={(_event, nextPage) => setPage(nextPage)} sx={{ alignSelf: "center" }} />
            )}
          </>
        ) : !requestsQuery.isError ? (
          <Alert severity="info">{direction === "received" ? "Отриманих запитів поки немає." : "Ви ще не надсилали запитів на обмін."}</Alert>
        ) : null}
      </Stack>
    </Container>
  );
}

export default function ExchangeRequestsPage() {
  return <AuthGuard><ExchangeRequestsContent /></AuthGuard>;
}
