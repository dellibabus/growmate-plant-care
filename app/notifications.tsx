import { Redirect, Stack } from "expo-router";

import { NotificationsScreen } from "@/features/notifications/screens/NotificationsScreen";
import { useAuthStore } from "@/store/auth";

export default function NotificationsRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentUser = useAuthStore((s) => s.currentUser);

  if (!isAuthenticated || !currentUser) {
    return <Redirect href="/login" />;
  }

  return (
    <>
      <Stack.Screen options={{ animation: "none" }} />
      <NotificationsScreen key={currentUser.id} userId={currentUser.id} />
    </>
  );
}
