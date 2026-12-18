import { Redirect, Stack, useLocalSearchParams, useRouter } from "expo-router";
import Sprout from "lucide-react-native/icons/sprout";

import { AppEmptyState, AppErrorState, AppHeader, AppLoader, AppScreen } from "@/components";
import { AddPlantScreen } from "@/features/garden/screens/AddPlantScreen";
import { CareHistoryScreen } from "@/features/garden/screens/CareHistoryScreen";
import { GrowthJournalScreen } from "@/features/garden/screens/GrowthJournalScreen";
import { PlantDetailsScreen } from "@/features/garden/screens/PlantDetailsScreen";
import { useGardenCollection } from "@/features/garden/use-garden-collection";
import { useAuthStore } from "@/store/auth";

export type PlantRouteMode = "details" | "edit" | "history" | "journal";

export function PlantRoute({ edit = false, mode }: { edit?: boolean; mode?: PlantRouteMode }) {
  const user = useAuthStore((state) => state.isAuthenticated ? state.currentUser : null);
  const { id } = useLocalSearchParams<{ id: string }>();
  const resolvedMode: PlantRouteMode = mode ?? (edit ? "edit" : "details");
  if (!user) return <Redirect href="/login" />;
  return (
    <>
      <Stack.Screen options={{ animation: "none" }} />
      <SelectedPlant key={`${user.id}:${id}`} userId={user.id} id={id} mode={resolvedMode} />
    </>
  );
}

function SelectedPlant({ userId, id, mode }: { userId: string; id: string; mode: PlantRouteMode }) {
  const router = useRouter();
  const { plants, loading, loadFailed } = useGardenCollection(userId);
  const plant = plants.find((item) => item.id === id);
  const back = () => router.dismissTo("/garden");
  const action = { label: "Return to My Garden", onPress: back };
  const title =
    mode === "edit"
      ? "Edit Plant"
      : mode === "history"
        ? "Care History"
        : mode === "journal"
          ? "Growth Journal"
          : "Plant Details";

  if (loading || loadFailed || !plant) {
    return (
      <AppScreen contentStyle={{ justifyContent: "center" }} header={<AppHeader title={title} onBack={back} />}>
        {loading ? <AppLoader label="Loading plant" /> : loadFailed ? (
          <AppErrorState title="Couldn’t load your garden" message="Try opening the plant again from My Garden." action={action} />
        ) : <AppEmptyState icon={Sprout} title="Plant not found" message="This plant is no longer in your garden." action={action} />}
      </AppScreen>
    );
  }
  if (mode === "edit") return <AddPlantScreen userId={userId} plant={plant} />;
  if (mode === "history") return <CareHistoryScreen plant={plant} />;
  if (mode === "journal") return <GrowthJournalScreen userId={userId} plant={plant} />;
  return <PlantDetailsScreen userId={userId} plant={plant} />;
}
