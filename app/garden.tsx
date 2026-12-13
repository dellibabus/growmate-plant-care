import { Redirect } from "expo-router";

import { mockGardenPlants } from "@/features/garden/data/garden-mock-data";
import { GardenScreen } from "@/features/garden/screens/GardenScreen";
import { useAuthStore } from "@/store/auth";

export default function GardenRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.currentUser);

  if (!isAuthenticated || !user) return <Redirect href="/login" />;

  return <GardenScreen key={user.id} user={user} plants={mockGardenPlants} />;
}
