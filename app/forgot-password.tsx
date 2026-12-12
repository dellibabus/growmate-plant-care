import { Redirect } from "expo-router";

import { ForgotPasswordScreen } from "@/features/authentication/screens/ForgotPasswordScreen";
import { useAuthStore } from "@/store/auth";

export default function ForgotPasswordRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (isAuthenticated) {
    return <Redirect href="/home" />;
  }

  return <ForgotPasswordScreen />;
}
