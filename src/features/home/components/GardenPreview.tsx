import { Droplet, Leaf, Lightbulb, ShieldAlert } from "lucide-react-native";
import { FlatList, Image, StyleSheet, View } from "react-native";

import { AppBadge, AppCard, AppText } from "@/components";
import { HomeSection } from "@/features/home/components/HomeSection";
import { gardenPreview, gardeningTip, todayTasks, type GardenPlant } from "@/features/home/data/home-mock-data";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type Props = { completedIds: ReadonlySet<string>; onViewAll: () => void };
const plantCardWidth = 156;
const plantPhotoHeight = Math.round(plantCardWidth / 1.35);

export function GardenPreview({ completedIds, onViewAll }: Props) {
  return (
    <HomeSection title="My garden" onViewAll={onViewAll}>
      <FlatList
        horizontal
        data={gardenPreview}
        keyExtractor={(plant) => plant.id}
        extraData={completedIds}
        showsHorizontalScrollIndicator={false}
        removeClippedSubviews={false}
        style={styles.plantList}
        contentContainerStyle={styles.plants}
        renderItem={({ item }) => {
          const task = todayTasks.find(({ plant }) => plant.id === item.id);
          const nextCare = task && completedIds.has(task.id) ? task.nextAfterCompletion : item.nextCare;
          return <PlantCard plant={item} nextCare={nextCare} />;
        }}
      />
    </HomeSection>
  );
}

function PlantCard({ plant, nextCare }: { plant: GardenPlant; nextCare: string }) {
  const { colors } = useResolvedTheme();
  const healthy = plant.health === "healthy";

  return (
    <AppCard padding={0} gap={0} elevation="subtle" style={styles.plant}>
      <Image source={plant.image} style={[styles.photo, { backgroundColor: colors.border }]} resizeMode="cover" aria-hidden />
      <View style={styles.plantCopy}>
        <AppText variant="bodySmall" weight={700}>{plant.name}</AppText>
        <AppBadge label={healthy ? "Healthy" : "Needs care"} status={healthy ? "success" : "warning"} icon={healthy ? Leaf : ShieldAlert} />
        <View style={styles.nextCare}>
          <Droplet size={14} color={colors.primary} aria-hidden />
          <AppText variant="caption" color="textSecondary" style={styles.careLabel}>{nextCare}</AppText>
        </View>
      </View>
    </AppCard>
  );
}

export function GardeningTip() {
  const { colors } = useResolvedTheme();
  return (
    <AppCard padding={16} gap={12} style={[styles.tip, { borderColor: `${colors.accent}88` }]}>
      <View aria-hidden style={[styles.tipIcon, { backgroundColor: `${colors.accent}35` }]}>
        <Lightbulb size={20} color={colors.warningText} />
      </View>
      <View style={styles.tipCopy}>
        <AppText variant="caption" color="warningText" weight={700}>Gardening tip</AppText>
        <AppText variant="bodyMedium" weight={700} accessibilityRole="header">{gardeningTip.title}</AppText>
        <AppText variant="bodySmall" color="textSecondary">{gardeningTip.body}</AppText>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  plantList: { marginHorizontal: -layout.screenPaddingHorizontal },
  plants: { gap: spacing[12], paddingHorizontal: layout.screenPaddingHorizontal, paddingVertical: spacing[4] },
  plant: { width: plantCardWidth, overflow: "hidden" },
  photo: { width: "100%", height: plantPhotoHeight },
  plantCopy: { flex: 1, padding: spacing[12], gap: spacing[8] },
  nextCare: { flexDirection: "row", alignItems: "center", gap: spacing[4], marginTop: "auto" },
  careLabel: { flexShrink: 1 },
  tip: { flexDirection: "row", alignItems: "flex-start" },
  tipIcon: { width: spacing[40], height: spacing[40], alignItems: "center", justifyContent: "center", borderRadius: radii.medium },
  tipCopy: { flex: 1, minWidth: 0, gap: spacing[4] },
});
