import CalendarDays from "lucide-react-native/icons/calendar-days";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { Image, Pressable, StyleSheet, View } from "react-native";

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
  return `View ${plant.name}, ${plant.botanicalName}, ${plant.category}, ${healthLabel(plant)}, ${plant.nextCare}`;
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
  const { colors, typography } = useResolvedTheme();

  return (
    <Pressable
      cssInterop={false}
      accessibilityRole="button"
      accessibilityLabel={plantLabel(plant)}
      onPress={() => onOpen(plant)}
      style={({ pressed }) => [{ width }, pressed && styles.pressed]}
    >
      <AppCard padding={0} gap={0} radius="large" elevation="subtle" style={styles.gridCard}>
        <Image
          source={plant.image}
          resizeMode="cover"
          style={[styles.cover, { height: Math.round(width * 0.78), backgroundColor: colors.border }]}
          aria-hidden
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
        <Image source={plant.image} resizeMode="cover" style={[styles.thumbnail, { backgroundColor: colors.border }]} aria-hidden />
        <View style={styles.listCopy}>
          <View>
            <AppText variant="bodySmall" weight={700}>{plant.name}</AppText>
            <AppText variant="caption" color="textSecondary" style={styles.botanical}>{plant.botanicalName}</AppText>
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
  gridCopy: { flex: 1, padding: spacing[12], gap: spacing[4] },
  care: { flexDirection: "row", alignItems: "flex-start", gap: spacing[4], marginTop: spacing[4] },
  careText: { flex: 1, minWidth: 0 },
  listCard: { flexDirection: "row", alignItems: "center", minHeight: spacing[64] },
  listCopy: { flex: 1, minWidth: 0, gap: spacing[4] },
  thumbnail: { width: spacing[64], height: spacing[64], borderRadius: radii.medium },
  botanical: { fontStyle: "italic" },
});
