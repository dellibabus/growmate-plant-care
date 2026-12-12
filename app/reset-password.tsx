import { Redirect } from "expo-router";

import { ResetPasswordScreen } from "@/features/authentication/screens/ResetPasswordScreen";
import { useAuthStore } from "@/store/auth";

export default function ResetPasswordRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const pendingPasswordReset = useAuthStore((s) => s.pendingPasswordReset);

  if (isAuthenticated) {
    return <Redirect href="/home" />;
  }
  if (!pendingPasswordReset || !pendingPasswordReset.otpVerified) {
    return <Redirect href="/forgot-password" />;
  }

  return <ResetPasswordScreen />;
}
