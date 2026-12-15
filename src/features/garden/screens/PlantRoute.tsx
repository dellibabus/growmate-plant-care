import { Redirect, Stack, useLocalSearchParams, useRouter } from "expo-router";
import Sprout from "lucide-react-native/icons/sprout";

import { AppEmptyState, AppErrorState, AppHeader, AppLoader, AppScreen } from "@/components";
import { AddPlantScreen } from "@/features/garden/screens/AddPlantScreen";
import { PlantDetailsScreen } from "@/features/garden/screens/PlantDetailsScreen";
import { useGardenCollection } from "@/features/garden/use-garden-collection";
import { useAuthStore } from "@/store/auth";

export function PlantRoute({ edit = false }: { edit?: boolean }) {
  const user = useAuthStore((state) => state.isAuthenticated ? state.currentUser : null);
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!user) return <Redirect href="/login" />;
  return (
    <>
      <Stack.Screen options={{ animation: "none" }} />
      <SelectedPlant key={`${user.id}:${id}`} userId={user.id} id={id} edit={edit} />
    </>
  );
}

function SelectedPlant({ userId, id, edit }: { userId: string; id: string; edit: boolean }) {
  const router = useRouter();
  const { plants, loading, loadFailed } = useGardenCollection(userId);
  const plant = plants.find((item) => item.id === id);
  const back = () => router.dismissTo("/garden");
  const action = { label: "Return to My Garden", onPress: back };

  if (loading || loadFailed || !plant) {
    return (
      <AppScreen contentStyle={{ justifyContent: "center" }} header={<AppHeader title={edit ? "Edit Plant" : "Plant Details"} onBack={back} />}>
        {loading ? <AppLoader label="Loading plant" /> : loadFailed ? (
          <AppErrorState title="Couldn’t load your garden" message="Try opening the plant again from My Garden." action={action} />
        ) : <AppEmptyState icon={Sprout} title="Plant not found" message="This plant is no longer in your garden." action={action} />}
      </AppScreen>
    );
  }
  return edit ? <AddPlantScreen userId={userId} plant={plant} /> : <PlantDetailsScreen userId={userId} plant={plant} />;
}
