"use client";

import { useState } from "react";
import AdminGuard from "@/features/auth/components/AdminGuard";
import { useAuthStore } from "@/features/auth/store";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Pagination,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Tooltip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { useDeleteUser, useUsers } from "../hooks";
import type { AdminUser } from "../schemas";
import UserFormDialog from "./UserFormDialog";

const PAGE_SIZE = 10;

function AdminUsersContent() {
  const currentUser = useAuthStore((state) => state.user);
  const [page, setPage] = useState(1);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
  const usersQuery = useUsers({ page, limit: PAGE_SIZE });
  const deleteMutation = useDeleteUser();
  const users = usersQuery.data?.users ?? [];

  const confirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await deleteMutation.mutateAsync(userToDelete.id);
      setUserToDelete(null);
      if (users.length === 1 && page > 1) setPage((current) => current - 1);
    } catch {
      // The server message is displayed in the confirmation dialog.
    }
  };

  return (
    <Container component="main" maxWidth="lg" sx={{ py: { xs: 4, md: 7 } }}>
      <Stack spacing={3}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "stretch", sm: "center" }} gap={2}>
          <Box>
            <Typography component="h1" variant="h3" fontWeight={700}>Користувачі</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>Керуйте обліковими записами та ролями.</Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button component="a" href="/admin/books" variant="outlined">Керування книгами</Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setIsCreating(true)}>Додати користувача</Button>
          </Stack>
        </Stack>
        {usersQuery.isError && <Alert severity="error">{usersQuery.error.message || "Не вдалося завантажити список користувачів."}</Alert>}
        {deleteMutation.isError && !userToDelete && <Alert severity="error">{deleteMutation.error.message || "Не вдалося видалити користувача."}</Alert>}
        {usersQuery.isPending ? (
          <Stack spacing={1}>{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} variant="rounded" height={58} />)}</Stack>
        ) : users.length > 0 ? (
          <>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Ім’я</TableCell>
                    <TableCell>Електронна адреса</TableCell>
                    <TableCell>Роль</TableCell>
                    <TableCell align="right">Дії</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id} hover>
                      <TableCell>{user.name}{user.id === currentUser?.id ? " (ви)" : ""}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell><Chip size="small" color={user.role === "admin" ? "primary" : "default"} label={user.role === "admin" ? "Адміністратор" : "Користувач"} /></TableCell>
                      <TableCell align="right">
                        <Tooltip title="Редагувати">
                          <IconButton aria-label={`Редагувати ${user.name}`} onClick={() => setEditingUser(user)}><EditOutlinedIcon /></IconButton>
                        </Tooltip>
                        <Tooltip title={user.id === currentUser?.id ? "Не можна видалити власний обліковий запис" : "Видалити"}>
                          <span><IconButton aria-label={`Видалити ${user.name}`} color="error" disabled={user.id === currentUser?.id} onClick={() => setUserToDelete(user)}><DeleteOutlineIcon /></IconButton></span>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {(usersQuery.data?.pagination.totalPages ?? 0) > 1 && (
              <Pagination page={page} count={usersQuery.data?.pagination.totalPages ?? 1} onChange={(_event, nextPage) => setPage(nextPage)} sx={{ alignSelf: "center" }} />
            )}
          </>
        ) : !usersQuery.isError ? <Alert severity="info">Користувачів не знайдено.</Alert> : null}
      </Stack>
      {(isCreating || editingUser) && (
        <UserFormDialog user={editingUser} onClose={() => { setIsCreating(false); setEditingUser(null); }} />
      )}
      <Dialog open={Boolean(userToDelete)} onClose={() => setUserToDelete(null)}>
        <DialogTitle>Видалити користувача?</DialogTitle>
        <DialogContent>
          <Stack spacing={1}>
            <Typography>Обліковий запис {userToDelete?.name} буде видалено.</Typography>
            {deleteMutation.isError && <Alert severity="error">{deleteMutation.error.message || "Не вдалося видалити користувача."}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUserToDelete(null)} disabled={deleteMutation.isPending}>Скасувати</Button>
          <Button color="error" variant="contained" onClick={confirmDelete} disabled={deleteMutation.isPending}>{deleteMutation.isPending ? "Видаляємо…" : "Видалити"}</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default function AdminUsersPage() {
  return <AdminGuard><AdminUsersContent /></AdminGuard>;
}
