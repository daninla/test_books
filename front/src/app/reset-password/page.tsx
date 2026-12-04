import ResetPasswordForm from "@/features/auth/components/ResetPasswordForm";

type ResetPasswordRouteProps = { searchParams: Promise<{ token?: string }> };

export default async function ResetPasswordRoute({ searchParams }: ResetPasswordRouteProps) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={token ?? ""} />;
}
