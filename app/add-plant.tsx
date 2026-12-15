import { Redirect } from "expo-router";

import { AddPlantScreen } from "@/features/garden/screens/AddPlantScreen";
import { useAuthStore } from "@/store/auth";

export default function AddPlantRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.currentUser);

  if (!isAuthenticated || !user) return <Redirect href="/login" />;
  return <AddPlantScreen key={user.id} userId={user.id} />;
}
