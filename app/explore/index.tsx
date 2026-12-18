import { Redirect } from "expo-router";

import { ExploreScreen } from "@/features/explore/screens/ExploreScreen";
import { useAuthStore } from "@/store/auth";

export default function ExploreRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentUser = useAuthStore((s) => s.currentUser);

  if (!isAuthenticated || !currentUser) {
    return <Redirect href="/login" />;
  }

  return <ExploreScreen key={currentUser.id} user={currentUser} />;
}
