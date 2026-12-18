import { useRouter } from "expo-router";
import Check from "lucide-react-native/icons/check";
import Sprout from "lucide-react-native/icons/sprout";
import X from "lucide-react-native/icons/x";
import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import {
  AccessibilityInfo,
  FlatList,
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
  type TextInput,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { AppCard, AppEmptyState, AppHeading, AppScreen, AppSearchInput, AppText } from "@/components";
import { APP_NAME } from "@/constants/app";
import type { AuthUser } from "@/features/authentication/types";
import { ExplorePlantCard, FeaturedPlantCard } from "@/features/explore/components/ExploreCards";
import {
  exploreCategories,
  filterPlantLibrary,
  getFeaturedLibraryPlant,
  plantLibrary,
  type ExploreCategoryFilter,
  type LibraryPlant,
} from "@/features/explore/data/plant-library";
import { HomeTabBar, type HomeDestination } from "@/features/home/components/HomeActions";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const lightEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-emblem.png");
const darkEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-icon-adaptive.png");
const wordmark: ImageSourcePropType = require("../../../../assets/branding/growmate-wordmark.png");

type PlantRow = { first: LibraryPlant; second?: LibraryPlant };

export function ExploreScreen(_props: { user: AuthUser }) {
  const router = useRouter();
  const { colors, scheme } = useResolvedTheme();
  const { width } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const list = useRef<FlatList<PlantRow>>(null);
  const searchRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ExploreCategoryFilter>("All Plants");
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  const safeWidth = width - left - right;
  const contentWidth = Math.min(safeWidth, layout.formMaxWidth);
  const cardWidth = (contentWidth - 2 * layout.screenPaddingHorizontal - spacing[12]) / 2;

  const featuredPlant = useMemo(() => getFeaturedLibraryPlant(), []);
  const filtered = useMemo(() => filterPlantLibrary(plantLibrary, query, category), [query, category]);
  const showFeatured = category === "All Plants" && query.trim().length === 0;

  const rows = useMemo(() => {
    const result: PlantRow[] = [];
    for (let i = 0; i < filtered.length; i += 2) {
      result.push({ first: filtered[i], second: filtered[i + 1] });
    }
    return result;
  }, [filtered]);

  function openPlant(plant: LibraryPlant) {
    Keyboard.dismiss();
    router.push({ pathname: "/explore/[slug]", params: { slug: plant.slug } });
  }

  function resetFilters() {
    setQuery("");
    setCategory("All Plants");
  }

  function selectDestination(destination: HomeDestination) {
    if (destination === "explore") {
      list.current?.scrollToOffset({ offset: 0, animated: !reduceMotion });
    } else if (destination === "home") {
      Keyboard.dismiss();
      router.dismissTo("/home");
    } else if (destination === "garden") {
      Keyboard.dismiss();
      router.navigate("/garden");
    } else if (destination === "profile") {
      Keyboard.dismiss();
      router.navigate("/profile");
    } else if (destination === "scan") {
      Keyboard.dismiss();
      router.navigate("/scan");
    }
  }

  const clearAction = query ? {
    icon: X,
    accessibilityLabel: "Clear plant search",
    useNativePressableStyle: true,
    onPress: () => {
      setQuery("");
      searchRef.current?.focus();
    },
  } : undefined;

  return (
    <AppScreen safeArea={false} padded={false}>
      <SafeAreaView edges={["top", "left", "right"]} style={styles.body}>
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
            <View style={styles.headerContent}>
              <View style={styles.header}>
                <View style={styles.brand}>
                  <View style={styles.emblemFrame}>
                    <Image
                      source={scheme === "dark" ? darkEmblem : lightEmblem}
                      style={[styles.emblem, scheme === "dark" && styles.darkEmblem]}
                      resizeMode="contain"
                      aria-hidden
                    />
                  </View>
                  <Image
                    source={wordmark}
                    style={[styles.wordmark, scheme === "dark" && { tintColor: colors.primary }]}
                    resizeMode="contain"
                    accessibilityLabel={APP_NAME}
                  />
                </View>
                <View style={styles.copy}>
                  <AppHeading variant="heading1" style={styles.title}>Explore</AppHeading>
                  <AppText variant="bodySmall" color="textSecondary">
                    Discover plants and grow your garden.
                  </AppText>
                </View>
              </View>

              <AppSearchInput
                ref={searchRef}
                value={query}
                onChangeText={setQuery}
                trailingAction={clearAction}
                accessibilityLabel="Search plant library"
                placeholder="Search by plant, scientific name, or category"
              />

              <ScrollView
                horizontal
                style={styles.filterScroller}
                contentContainerStyle={styles.filterRow}
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                accessibilityRole="tablist"
                accessibilityLabel="Plant library categories"
              >
                {exploreCategories.map((item) => {
                  const selected = item === category;
                  return (
                    <Pressable
                      key={item}
                      cssInterop={false}
                      accessibilityRole="tab"
                      accessibilityLabel={item}
                      accessibilityState={{ selected }}
                      aria-selected={selected}
                      onPress={() => setCategory(item)}
                      style={({ pressed }) => [
                        styles.chip,
                        {
                          backgroundColor: selected ? colors.primary : colors.surface,
                          borderColor: selected ? colors.primary : colors.borderStrong,
                          opacity: pressed ? (reduceMotion ? 1 : 0.78) : 1,
                        },
                      ]}
                    >
                      <AppText
                        variant="label"
                        weight={selected ? 700 : 600}
                        color={selected ? "onPrimary" : "textPrimary"}
                        numberOfLines={1}
                      >
                        {item}
                      </AppText>
                      {selected && <Check size={14} color={colors.onPrimary} aria-hidden />}
                    </Pressable>
                  );
                })}
              </ScrollView>

              {showFeatured && (
                <View style={styles.sectionBlock}>
                  <AppText variant="heading3" accessibilityRole="header">
                    Featured plant
                  </AppText>
                  <FeaturedPlantCard plant={featuredPlant} onOpen={openPlant} />
                </View>
              )}

              <View style={styles.discoverBar}>
                <AppText variant="heading3" accessibilityRole="header">
                  Discover plants
                </AppText>
                <AppText variant="bodySmall" color="textSecondary" accessibilityLiveRegion="polite">
                  {filtered.length === 1 ? "1 plant" : `${filtered.length} plants`}
                </AppText>
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <AppCard padding={24} radius="large" elevation="subtle">
                <AppEmptyState
                  icon={Sprout}
                  title="No plants found"
                  message="No plants match your current search or category filter."
                  action={{
                    label: "Reset filters",
                    onPress: resetFilters,
                    variant: "outline",
                    useNativePressableStyle: true,
                  }}
                />
              </AppCard>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.gridRow}>
              <ExplorePlantCard plant={item.first} width={cardWidth} onOpen={openPlant} />
              {item.second && <ExplorePlantCard plant={item.second} width={cardWidth} onOpen={openPlant} />}
            </View>
          )}
        />
      </SafeAreaView>

      <SafeAreaView edges={["bottom", "left", "right"]} style={{ backgroundColor: colors.surface }}>
        <HomeTabBar activeTab="explore" onSelect={selectDestination} />
      </SafeAreaView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  list: { flex: 1 },
  listContent: { paddingTop: spacing[12], paddingBottom: spacing[24], gap: spacing[12] },
  headerContent: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    gap: spacing[16],
  },
  header: { gap: spacing[8] },
  brand: { flexDirection: "row", alignItems: "center", gap: spacing[4] },
  emblemFrame: { width: spacing[24], height: spacing[24], overflow: "hidden", alignItems: "center", justifyContent: "center" },
  emblem: { width: "100%", height: "100%" },
  darkEmblem: { transform: [{ scale: 1.8 }] },
  wordmark: { width: 88, height: 18, flexShrink: 1 },
  copy: { gap: spacing[4] },
  title: { letterSpacing: -0.9 },
  filterScroller: { marginHorizontal: -layout.screenPaddingHorizontal },
  filterRow: { flexDirection: "row", gap: spacing[8], paddingHorizontal: layout.screenPaddingHorizontal },
  chip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing[16],
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[8],
  },
  sectionBlock: { gap: spacing[8] },
  discoverBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[8],
  },
  gridRow: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    flexDirection: "row",
    gap: spacing[12],
  },
  emptyWrap: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
  },
});
