import Plus from "lucide-react-native/icons/plus";
import X from "lucide-react-native/icons/x";
import { Image, StyleSheet } from "react-native";

import { AppCard, AppEmptyState } from "@/components";
import { emptyGardenImage } from "@/features/garden/data/garden-mock-data";
import type { GardenFilter } from "@/features/garden/types";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";

type Props = {
  isGardenEmpty: boolean;
  searching: boolean;
  filter: GardenFilter;
  onAdd: () => void;
  onClear: () => void;
};

export function GardenEmptyState({ isGardenEmpty, searching, filter, onAdd, onClear }: Props) {
  const title = isGardenEmpty ? "Grow your garden" : searching ? "No matching plants" : `No plants in ${filter}`;
  const message = isGardenEmpty
    ? "Add your first plant to start your collection."
    : searching
      ? "Try another plant name or clear your filters."
      : "Choose another category or clear your filters.";

  return (
    <AppCard padding={16} gap={8} style={styles.card}>
      <Image source={emptyGardenImage} resizeMode="cover" style={styles.photo} aria-hidden />
      <AppEmptyState
        title={title}
        message={message}
        action={{
          useNativePressableStyle: true,
          size: "small",
          label: isGardenEmpty ? "Add Your First Plant" : "Clear Filters",
          leadingIcon: isGardenEmpty ? Plus : X,
          variant: isGardenEmpty ? "primary" : "outline",
          onPress: isGardenEmpty ? onAdd : onClear,
        }}
      />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: "center" },
  photo: { width: spacing[48], height: spacing[48], borderRadius: radii.pill },
});
