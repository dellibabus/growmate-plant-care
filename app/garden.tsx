import { Redirect } from "expo-router";

import { AppLoader, AppScreen } from "@/components";
import type { AuthUser } from "@/features/authentication/types";
import { GardenScreen } from "@/features/garden/screens/GardenScreen";
import { useGardenCollection } from "@/features/garden/use-garden-collection";
import { useAuthStore } from "@/store/auth";

export default function GardenRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.currentUser);

  if (!isAuthenticated || !user) return <Redirect href="/login" />;

  return <GardenCollection key={user.id} user={user} />;
}

function GardenCollection({ user }: { user: AuthUser }) {
  const { plants, loading } = useGardenCollection(user.id);
  if (loading) {
    return <AppScreen contentStyle={{ justifyContent: "center" }}><AppLoader label="Loading your garden" /></AppScreen>;
  }
  return <GardenScreen user={user} plants={plants} />;
}
