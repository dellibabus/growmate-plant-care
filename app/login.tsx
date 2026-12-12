import { Redirect } from "expo-router";

import { LoginScreen } from "@/features/authentication/screens/LoginScreen";
import { useAuthStore } from "@/store/auth";

export default function LoginRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (isAuthenticated) {
    return <Redirect href="/home" />;
  }

  return <LoginScreen />;
}
