import { Redirect } from "expo-router";

import { PasswordResetSuccessScreen } from "@/features/authentication/screens/PasswordResetSuccessScreen";
import { useAuthStore } from "@/store/auth";

export default function PasswordResetSuccessRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (isAuthenticated) {
    return <Redirect href="/home" />;
  }

  return <PasswordResetSuccessScreen />;
}
