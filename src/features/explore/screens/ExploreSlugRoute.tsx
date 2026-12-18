import { Redirect, Stack, useLocalSearchParams, useRouter } from "expo-router";

import { AppErrorState, AppHeader, AppScreen } from "@/components";
import { getLibraryPlantBySlug } from "@/features/explore/data/plant-library";
import { ExplorePlantDetailsScreen } from "@/features/explore/screens/ExplorePlantDetailsScreen";
import { PlantCareGuideScreen } from "@/features/explore/screens/PlantCareGuideScreen";
import { useAuthStore } from "@/store/auth";

export type ExploreSlugMode = "details" | "care-guide";

export function ExploreSlugRoute({ mode = "details" }: { mode?: ExploreSlugMode }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentUser = useAuthStore((s) => s.currentUser);
  const { slug } = useLocalSearchParams<{ slug: string }>();

  if (!isAuthenticated || !currentUser) {
    return <Redirect href="/login" />;
  }

  const plant = getLibraryPlantBySlug(slug);
  const backToExplore = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/explore");
  };

  if (!plant) {
    return (
      <>
        <Stack.Screen options={{ animation: "none" }} />
        <AppScreen
          contentStyle={{ justifyContent: "center" }}
          header={
            <AppHeader
              title={mode === "care-guide" ? "Plant Care Guide" : "Plant Guide"}
              backLabel="Back to Explore"
              onBack={backToExplore}
            />
          }
        >
          <AppErrorState
            title="Plant not found"
            message="This plant is not in the Explore library or the link may be invalid."
            action={{ label: "Back to Explore", onPress: backToExplore, useNativePressableStyle: true }}
          />
        </AppScreen>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ animation: "none" }} />
      {mode === "care-guide" ? (
        <PlantCareGuideScreen key={`${currentUser.id}:${plant.slug}:guide`} userId={currentUser.id} plant={plant} />
      ) : (
        <ExplorePlantDetailsScreen key={`${currentUser.id}:${plant.slug}`} userId={currentUser.id} plant={plant} />
      )}
    </>
  );
}
