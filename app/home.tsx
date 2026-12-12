import { Redirect } from "expo-router";

import { HomePlaceholderScreen } from "@/features/authentication/screens/HomePlaceholderScreen";
import { useAuthStore } from "@/store/auth";

export default function HomeRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentUser = useAuthStore((s) => s.currentUser);

  if (!isAuthenticated || !currentUser) {
    return <Redirect href="/login" />;
  }

  return <HomePlaceholderScreen />;
}
