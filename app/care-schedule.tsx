import { Redirect, Stack, useLocalSearchParams } from "expo-router";

import { CareScheduleScreen } from "@/features/garden/screens/CareScheduleScreen";
import { useAuthStore } from "@/store/auth";

export default function CareScheduleRoute() {
  const user = useAuthStore((state) => state.isAuthenticated ? state.currentUser : null);
  const { plantId } = useLocalSearchParams<{ plantId?: string }>();
  if (!user) return <Redirect href="/login" />;

  return (
    <>
      <Stack.Screen options={{ animation: "none" }} />
      <CareScheduleScreen key={`${user.id}:${plantId ?? "all"}`} userId={user.id} initialPlantId={plantId} />
    </>
  );
}
