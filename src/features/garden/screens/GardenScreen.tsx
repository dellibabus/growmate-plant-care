import { useRouter } from "expo-router";
import Plus from "lucide-react-native/icons/plus";
import { useMemo, useRef, useState } from "react";
import { FlatList, Keyboard, KeyboardAvoidingView, Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { AppModal, AppScreen } from "@/components";
import { ButtonSurface } from "@/components/ui/internal/ButtonSurface";
import type { AuthUser } from "@/features/authentication/types";
import { GardenControls } from "@/features/garden/components/GardenControls";
import { GardenEmptyState } from "@/features/garden/components/GardenEmptyState";
import { GardenHeader } from "@/features/garden/components/GardenHeader";
import { PlantGridCard, PlantListItem } from "@/features/garden/components/GardenPlantCards";
import { GardenSummary } from "@/features/garden/components/GardenSummary";
import type { CollectionPlant, GardenFilter, GardenView } from "@/features/garden/types";
import { HomeTabBar, type HomeDestination } from "@/features/home/components/HomeActions";
import { HomeUtilityDialog } from "@/features/home/components/HomeDialog";
import { useAuthStore } from "@/store/auth";
import { palettes } from "@/theme/colors";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type PlantRow = { first: CollectionPlant; second?: CollectionPlant };
type GardenDialog = "add" | "scan" | "explore" | "profile" | CollectionPlant;
type Props = { user: AuthUser; plants: readonly CollectionPlant[] };

export function GardenScreen({ user, plants }: Props) {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const { colors, shadows } = useResolvedTheme();
  const { width } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const list = useRef<FlatList<PlantRow>>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<GardenFilter>("All");
  const [view, setView] = useState<GardenView>("grid");
  const [dialog, setDialog] = useState<GardenDialog | null>(null);
  const search = query.trim().toLowerCase();
  const healthy = plants.filter((plant) => plant.health === "healthy").length;
  const cardWidth = (Math.min(width - left - right, layout.formMaxWidth) - 2 * layout.screenPaddingHorizontal - spacing[12]) / 2;

  const filtered = useMemo(() => {
    const terms = search.split(/\s+/).filter(Boolean);
    return plants.filter((plant) => {
      const searchable = `${plant.name} ${plant.botanicalName} ${plant.category}`.toLowerCase();
      return (filter === "All" || plant.category === filter) && terms.every((term) => searchable.includes(term));
    });
  }, [filter, plants, search]);

  // A stable FlatList keeps the header, search focus and filters mounted when the row layout changes.
  const rows = useMemo(() => {
    const result: PlantRow[] = [];
    const columns = view === "grid" ? 2 : 1;
    for (let i = 0; i < filtered.length; i += columns) {
      result.push({ first: filtered[i], second: columns === 2 ? filtered[i + 1] : undefined });
    }
    return result;
  }, [filtered, view]);

  function openDialog(next: GardenDialog) {
    Keyboard.dismiss();
    setDialog(next);
  }

  function selectDestination(destination: HomeDestination) {
    if (destination === "home") {
      Keyboard.dismiss();
      router.dismissTo("/home");
    } else if (destination === "garden") {
      list.current?.scrollToOffset({ offset: 0, animated: false });
    } else {
      openDialog(destination);
    }
  }

  function handleLogout() {
    setDialog(null);
    logout();
    if (router.canDismiss()) router.dismissAll();
    router.replace("/login");
  }

  const openAdd = () => openDialog("add");
  const closeDialog = () => setDialog(null);

  return (
    <AppScreen safeArea={false} padded={false}>
      <SafeAreaView edges={["top", "left", "right"]} style={styles.body}>
        <KeyboardAvoidingView style={styles.body} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <FlatList
            ref={list}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            contentInsetAdjustmentBehavior="never"
            automaticallyAdjustContentInsets={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            data={rows}
            keyExtractor={({ first }) => first.id}
            ListHeaderComponent={
              <View style={styles.header}>
                <GardenHeader total={plants.length} onAdd={openAdd} />
                <GardenSummary total={plants.length} healthy={healthy} />
                <GardenControls
                  query={query} setQuery={setQuery} filter={filter} setFilter={setFilter}
                  view={view} setView={setView} count={filtered.length}
                />
              </View>
            }
            ListEmptyComponent={
              <GardenEmptyState
                isGardenEmpty={plants.length === 0}
                searching={!!search}
                filter={filter}
                onAdd={openAdd}
                onClear={() => {
                  setQuery("");
                  setFilter("All");
                }}
              />
            }
            renderItem={({ item }) => view === "grid" ? (
              <View style={styles.gridRow}>
                <PlantGridCard plant={item.first} width={cardWidth} onOpen={openDialog} />
                {item.second && <PlantGridCard plant={item.second} width={cardWidth} onOpen={openDialog} />}
              </View>
            ) : <PlantListItem plant={item.first} onOpen={openDialog} />}
          />
          <View style={[styles.dock, { backgroundColor: colors.background }]}>
            <ButtonSurface
              useNativePressableStyle
              iconOnly
              size="large"
              accessibilityLabel="Add Plant"
              onPress={openAdd}
              style={[styles.add, shadows.raised, { borderColor: colors.primary }]}
              renderContent={(_, _color, size) => <Plus size={size} color={palettes.light.onPrimary} aria-hidden />}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      <SafeAreaView edges={["bottom", "left", "right"]} style={{ backgroundColor: colors.surface }}>
        <HomeTabBar activeTab="garden" onSelect={selectDestination} />
      </SafeAreaView>
      {typeof dialog === "string" && <HomeUtilityDialog dialog={dialog} user={user} onClose={closeDialog} onLogout={handleLogout} />}
      {dialog && typeof dialog !== "string" && (
        <AppModal
          visible
          title={dialog.name}
          description="Plant details will be available in a future update."
          animationType="none"
          keyboardAware={false}
          onClose={closeDialog}
        />
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  list: { flex: 1, width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center" },
  listContent: { paddingHorizontal: layout.screenPaddingHorizontal, paddingTop: spacing[12], paddingBottom: spacing[16], gap: spacing[12] },
  header: { gap: spacing[12] },
  gridRow: { flexDirection: "row", gap: spacing[12], alignItems: "stretch" },
  dock: {
    width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center", alignItems: "flex-end",
    paddingHorizontal: layout.screenPaddingHorizontal, paddingTop: spacing[4], paddingBottom: spacing[8],
  },
  add: { width: 56, height: 56, borderRadius: radii.pill, alignSelf: "flex-end", backgroundColor: palettes.light.primary },
});
