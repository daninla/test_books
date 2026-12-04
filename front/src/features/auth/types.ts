export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AuthSession = {
  accessToken: string;
  user: AuthUser;
};
