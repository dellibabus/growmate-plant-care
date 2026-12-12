import { Redirect } from "expo-router";

import { ResetPasswordOtpScreen } from "@/features/authentication/screens/ResetPasswordOtpScreen";
import { useAuthStore } from "@/store/auth";

export default function ResetPasswordOtpRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const pendingPasswordReset = useAuthStore((s) => s.pendingPasswordReset);

  if (isAuthenticated) {
    return <Redirect href="/home" />;
  }
  if (!pendingPasswordReset) {
    return <Redirect href="/forgot-password" />;
  }

  return <ResetPasswordOtpScreen />;
}
