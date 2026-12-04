import LoginForm from "@/features/auth/components/LoginForm";

type LoginPageProps = { searchParams: Promise<{ session?: string; passwordReset?: string }> };

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { session, passwordReset } = await searchParams;
  return <LoginForm sessionExpired={session === "expired"} passwordReset={passwordReset === "1"} />;
}
