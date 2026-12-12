import { Redirect } from "expo-router";

import { RegisterScreen } from "@/features/authentication/screens/RegisterScreen";
import { useAuthStore } from "@/store/auth";

export default function RegisterRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (isAuthenticated) {
    return <Redirect href="/home" />;
  }

  return <RegisterScreen />;
}
