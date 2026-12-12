import { Redirect } from "expo-router";

import { VerifyEmailScreen } from "@/features/authentication/screens/VerifyEmailScreen";
import { useAuthStore } from "@/store/auth";

export default function VerifyEmailRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const pendingRegistration = useAuthStore((s) => s.pendingRegistration);

  if (isAuthenticated) {
    return <Redirect href="/home" />;
  }
  if (!pendingRegistration) {
    return <Redirect href="/register" />;
  }

  return <VerifyEmailScreen />;
}
