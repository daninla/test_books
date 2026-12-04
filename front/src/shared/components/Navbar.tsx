"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppBar, Box, Button, Container, Toolbar, Typography } from "@mui/material";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import { useAuthStore } from "@/features/auth/store";

export default function Navbar() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const clearSession = useAuthStore((state) => state.clearSession);

  const signOut = () => {
    clearSession();
    router.push("/login");
  };

  return (
    <AppBar position="static" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "background.paper" }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 2, minHeight: 68 }}>
          <AutoStoriesOutlinedIcon color="primary" />
          <Typography component={Link} href="/books" variant="h6" fontWeight={700} color="text.primary" sx={{ textDecoration: "none", mr: "auto" }}>
            Книгообмін
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0, sm: 1 } }}>
            <Button component={Link} href="/books">Каталог</Button>
            {hasHydrated && user ? <>
              <Button component={Link} href="/me/books" color="inherit" sx={{ textTransform: "none" }}>
                {user.name} · Кабінет
              </Button>
              <Button component={Link} href="/me/exchange-requests">Запити</Button>
              <Button component={Link} href="/profile">Профіль</Button>
              {user.role === "admin" && <Button component={Link} href="/admin">Адмінка</Button>}
              <Button onClick={signOut}>Вийти</Button>
            </> : hasHydrated ? <>
              <Button component={Link} href="/login">Увійти</Button>
              <Button component={Link} href="/register" variant="contained">Реєстрація</Button>
            </> : <>
              <Box aria-hidden="true" sx={{ width: 170 }} />
            </>}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
