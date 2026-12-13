import Grid2X2 from "lucide-react-native/icons/grid-2x2";
import List from "lucide-react-native/icons/list";
import X from "lucide-react-native/icons/x";
import { useRef, type ComponentRef } from "react";
import { ScrollView, StyleSheet, View, type TextInput } from "react-native";

import { AppIconButton, AppSearchInput, AppText } from "@/components";
import { ButtonSurface } from "@/components/ui/internal/ButtonSurface";
import { plantCategories, type GardenFilter, type GardenView } from "@/features/garden/types";
import { palettes } from "@/theme/colors";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const filters = ["All", ...plantCategories] as const;
const modes = [
  { value: "grid", Icon: Grid2X2, label: "Grid view" },
  { value: "list", Icon: List, label: "List view" },
] as const;

type Props = {
  query: string;
  setQuery: (query: string) => void;
  filter: GardenFilter;
  setFilter: (filter: GardenFilter) => void;
  view: GardenView;
  setView: (view: GardenView) => void;
  count: number;
};

export function GardenControls({ query, setQuery, filter, setFilter, view, setView, count }: Props) {
  const { colors, scheme } = useResolvedTheme();
  const search = useRef<ComponentRef<typeof TextInput>>(null);
  const clearAction = query ? {
    icon: X,
    accessibilityLabel: "Clear plant search",
    useNativePressableStyle: true,
    onPress: () => {
      setQuery("");
      search.current?.focus();
    },
  } : undefined;

  return (
    <View style={styles.controls}>
      <AppSearchInput
        ref={search}
        value={query}
        onChangeText={setQuery}
        trailingAction={clearAction}
        accessibilityLabel="Search plants"
        placeholder="Search your plants"
      />
      <ScrollView
        horizontal
        style={styles.filterScroller}
        contentContainerStyle={styles.filterRow}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        accessibilityLabel="Plant categories"
      >
        {filters.map((category) => {
          const selected = filter === category;
          return (
            <ButtonSurface
              key={category}
              useNativePressableStyle
              size="small"
              variant={selected ? "primary" : "secondary"}
              accessibilityLabel={category}
              accessibilityState={{ selected }}
              aria-selected={selected}
              onPress={() => setFilter(category)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? palettes.light.primary : colors.surface,
                  borderColor: selected && scheme === "light" ? palettes.light.primary : colors.borderStrong,
                },
              ]}
              renderContent={(tone) => (
                <AppText variant="label" weight={600} color={tone} style={selected && styles.brandLabel}>{category}</AppText>
              )}
            />
          );
        })}
      </ScrollView>
      <View style={styles.collectionBar}>
        <AppText
          variant="bodySmall"
          color="textSecondary"
          weight={600}
          accessibilityLiveRegion="polite"
          style={styles.collectionCount}
        >
          {count} {count === 1 ? "plant" : "plants"} found
        </AppText>
        <View style={[styles.toggle, { backgroundColor: colors.surface, borderColor: colors.border }]} accessibilityLabel="Collection layout">
          {modes.map(({ value, Icon, label }) => {
            const selected = view === value;
            return (
              <AppIconButton
                key={value}
                useNativePressableStyle
                size="small"
                icon={Icon}
                variant={selected ? "primary" : "ghost"}
                accessibilityLabel={label}
                accessibilityState={{ selected }}
                aria-selected={selected}
                onPress={() => setView(value)}
                style={styles.viewButton}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  controls: { gap: spacing[8] },
  filterScroller: { marginHorizontal: -layout.screenPaddingHorizontal },
  filterRow: { paddingHorizontal: layout.screenPaddingHorizontal, paddingVertical: spacing[4], gap: spacing[8] },
  chip: { borderRadius: radii.pill },
  brandLabel: { color: palettes.light.onPrimary },
  collectionBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing[8] },
  collectionCount: { flexShrink: 1 },
  toggle: { flexDirection: "row", borderWidth: 1, borderRadius: radii.medium },
  viewButton: { borderRadius: radii.medium },
});
