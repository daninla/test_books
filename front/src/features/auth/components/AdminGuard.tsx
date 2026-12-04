"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress } from "@mui/material";
import { useAuthStore } from "../store";

export default function AdminGuard({ children }: Readonly<{ children: ReactNode }>) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAdmin = Boolean(user && accessToken && user.role === "admin");

  useEffect(() => {
    if (!hasHydrated) return;
    if (!accessToken) router.replace("/login");
    else if (user?.role !== "admin") router.replace("/books");
  }, [accessToken, hasHydrated, router, user?.role]);

  if (!hasHydrated || !isAdmin) {
    return <Box component="main" sx={{ minHeight: "60vh", display: "grid", placeItems: "center" }}><CircularProgress aria-label="Перевірка прав адміністратора" /></Box>;
  }

  return children;
}
