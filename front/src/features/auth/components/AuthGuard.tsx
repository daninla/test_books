"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress } from "@mui/material";
import { useAuthStore } from "../store";

type AuthGuardProps = Readonly<{
  children: ReactNode;
}>;

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = Boolean(user && accessToken);

  useEffect(() => {
    if (hasHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [hasHydrated, isAuthenticated, router]);

  if (!hasHydrated || !isAuthenticated) {
    return (
      <Box
        component="main"
        sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}
      >
        <CircularProgress aria-label="Перевірка автентифікації" />
      </Box>
    );
  }

  return children;
}
