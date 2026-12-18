import { Redirect } from "expo-router";

import { ProfileScreen } from "@/features/profile/screens/ProfileScreen";
import { useAuthStore } from "@/store/auth";

export default function ProfileRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentUser = useAuthStore((s) => s.currentUser);

  if (!isAuthenticated || !currentUser) {
    return <Redirect href="/login" />;
  }

  return <ProfileScreen key={currentUser.id} user={currentUser} />;
}
