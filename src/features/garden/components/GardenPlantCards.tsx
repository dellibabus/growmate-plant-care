import CalendarDays from "lucide-react-native/icons/calendar-days";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Sprout from "lucide-react-native/icons/sprout";
import { useState } from "react";
import { Image, Pressable, StyleSheet, View, type ImageStyle, type StyleProp, type ViewStyle } from "react-native";

import { AppBadge, AppCard, AppText } from "@/components";
import type { CollectionPlant } from "@/features/garden/types";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type PlantProps = { plant: CollectionPlant; onOpen: (plant: CollectionPlant) => void };

function healthLabel(plant: CollectionPlant) {
  return plant.health === "healthy" ? "Healthy" : "Needs attention";
}

function plantLabel(plant: CollectionPlant) {
  return [`View ${plant.name}`, plant.botanicalName, plant.category, healthLabel(plant), plant.nextCare].filter(Boolean).join(", ");
}

export function PlantPhoto({ image, photoUri, style }: Pick<CollectionPlant, "image" | "photoUri"> & { style: StyleProp<ImageStyle & ViewStyle> }) {
  const { colors } = useResolvedTheme();
  const [failed, setFailed] = useState(false);
  const source = photoUri ? { uri: photoUri } : image;
  if (source && !failed) {
    return (
      <Image source={source} resizeMode="cover" resizeMethod={photoUri ? "resize" : undefined}
        style={[style, { backgroundColor: colors.border }]} onError={() => setFailed(true)} aria-hidden />
    );
  }
  return (
    <View style={[style, styles.photoFallback, { backgroundColor: colors.background }]} aria-hidden>
      <Sprout size={spacing[32]} color={colors.primary} />
    </View>
  );
}

function HealthBadge({ plant }: Pick<PlantProps, "plant">) {
  return <AppBadge label={healthLabel(plant)} status={plant.health === "healthy" ? "success" : "warning"} />;
}

function NextCare({ label, grid = false }: { label: string; grid?: boolean }) {
  const { colors, typography } = useResolvedTheme();
  return (
    <View style={[styles.care, grid && { minHeight: typography.caption.lineHeight * 2 }]}>
      <CalendarDays size={14} color={colors.primary} aria-hidden />
      <AppText variant="caption" color="textSecondary" style={styles.careText}>{label}</AppText>
    </View>
  );
}

export function PlantGridCard({ plant, onOpen, width }: PlantProps & { width: number }) {
  const { typography } = useResolvedTheme();

  return (
    <Pressable
      cssInterop={false}
      accessibilityRole="button"
      accessibilityLabel={plantLabel(plant)}
      onPress={() => onOpen(plant)}
      style={({ pressed }) => [{ width }, pressed && styles.pressed]}
    >
      <AppCard padding={0} gap={0} radius="large" elevation="subtle" style={styles.gridCard}>
        <PlantPhoto
          key={plant.photoUri} image={plant.image} photoUri={plant.photoUri}
          style={[styles.cover, { height: Math.round(width * 0.78) }]}
        />
        <View style={styles.gridCopy}>
          <AppText variant="caption" weight={600} color="primary">{plant.category}</AppText>
          <AppText variant="bodySmall" weight={700} style={{ minHeight: typography.bodySmall.lineHeight * 2 }}>
            {plant.name}
          </AppText>
          <HealthBadge plant={plant} />
          <NextCare label={plant.nextCare} grid />
        </View>
      </AppCard>
    </Pressable>
  );
}

export function PlantListItem({ plant, onOpen }: PlantProps) {
  const { colors } = useResolvedTheme();

  return (
    <Pressable
      cssInterop={false}
      accessibilityRole="button"
      accessibilityLabel={plantLabel(plant)}
      onPress={() => onOpen(plant)}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <AppCard padding={12} gap={12} radius="large" elevation="subtle" style={styles.listCard}>
        <PlantPhoto key={plant.photoUri} image={plant.image} photoUri={plant.photoUri} style={styles.thumbnail} />
        <View style={styles.listCopy}>
          <View>
            <AppText variant="bodySmall" weight={700}>{plant.name}</AppText>
            {plant.botanicalName && (
              <AppText variant="caption" color="textSecondary" style={styles.botanical}>{plant.botanicalName}</AppText>
            )}
          </View>
          <HealthBadge plant={plant} />
          <NextCare label={plant.nextCare} />
        </View>
        <ChevronRight size={18} color={colors.primary} aria-hidden />
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.78 },
  gridCard: { flex: 1, overflow: "hidden" },
  cover: { width: "100%" },
  photoFallback: { alignItems: "center", justifyContent: "center" },
  gridCopy: { flex: 1, padding: spacing[12], gap: spacing[4] },
  care: { flexDirection: "row", alignItems: "flex-start", gap: spacing[4], marginTop: spacing[4] },
  careText: { flex: 1, minWidth: 0 },
  listCard: { flexDirection: "row", alignItems: "center", minHeight: spacing[64] },
  listCopy: { flex: 1, minWidth: 0, gap: spacing[4] },
  thumbnail: { width: spacing[64], height: spacing[64], borderRadius: radii.medium },
  botanical: { fontStyle: "italic" },
});
