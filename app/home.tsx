import { Redirect } from "expo-router";

import { HomeScreen } from "@/features/home/screens/HomeScreen";
import { useAuthStore } from "@/store/auth";

export default function HomeRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentUser = useAuthStore((s) => s.currentUser);

  if (!isAuthenticated || !currentUser) {
    return <Redirect href="/login" />;
  }

  return <HomeScreen key={currentUser.id} user={currentUser} />;
}
