import AuthGuard from "@/features/shared/auth/AuthGuard";
import UserShell from "@/features/user/layout/UserShell";

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <AuthGuard role="user">
      <UserShell>{children}</UserShell>
    </AuthGuard>
  );
}