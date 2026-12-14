import { Redirect } from "expo-router";

import { ResetPasswordScreen } from "@/features/authentication/screens/ResetPasswordScreen";
import { useAuthStore } from "@/store/auth";

export default function ResetPasswordRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const pendingPasswordReset = useAuthStore((s) => s.pendingPasswordReset);
  const passwordResetCompleted = useAuthStore((s) => s.passwordResetCompleted);

  if (isAuthenticated) {
    return <Redirect href="/home" />;
  }
  if (passwordResetCompleted) {
    return <Redirect href="/password-reset-success" />;
  }
  if (!pendingPasswordReset || !pendingPasswordReset.otpVerified) {
    return <Redirect href="/forgot-password" />;
  }

  return <ResetPasswordScreen />;
}
