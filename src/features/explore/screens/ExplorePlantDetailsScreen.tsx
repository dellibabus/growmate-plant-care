import { useRouter } from "expo-router";
import BookOpen from "lucide-react-native/icons/book-open";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Droplets from "lucide-react-native/icons/droplets";
import Leaf from "lucide-react-native/icons/leaf";
import MapPin from "lucide-react-native/icons/map-pin";
import Sun from "lucide-react-native/icons/sun";
import Tag from "lucide-react-native/icons/tag";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppBadge, AppButton, AppCard, AppDivider, AppHeader, AppScreen, AppText } from "@/components";
import type { AppIcon } from "@/components/types";
import { AddLibraryPlantSection } from "@/features/explore/components/AddLibraryPlantSheet";
import { LibraryPlantImage } from "@/features/explore/components/ExploreCards";
import type { LibraryPlant } from "@/features/explore/data/plant-library";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

function RequirementRow({
  icon: Icon,
  label,
  value,
  guidance,
}: {
  icon: AppIcon;
  label: string;
  value: string;
  guidance?: string;
}) {
  const { colors } = useResolvedTheme();

  return (
    <View style={styles.reqRow}>
      <View style={[styles.iconTile, { backgroundColor: colors.background }]} aria-hidden>
        <Icon size={spacing[20]} color={colors.primary} />
      </View>
      <View style={styles.reqCopy}>
        <AppText variant="caption" color="textSecondary">{label}</AppText>
        <AppText variant="bodySmall" weight={700}>{value}</AppText>
        {guidance && <AppText variant="caption" color="textSecondary">{guidance}</AppText>}
      </View>
    </View>
  );
}

export function ExplorePlantDetailsScreen({ userId, plant }: { userId: string; plant: LibraryPlant }) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const { width } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();

  const contentWidth = Math.min(width - left - right, layout.formMaxWidth) - 2 * layout.screenPaddingHorizontal;
  const heroHeight = Math.min(300, Math.round(contentWidth / 1.45));
  const locationSummary = plant.suitableLocations.length === 2
    ? "Indoor or Outdoor"
    : plant.suitableLocations[0];

  function goBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/explore");
  }

  return (
    <AppScreen
      scrollable
      padded={false}
      contentStyle={styles.content}
      scrollProps={{
        contentInsetAdjustmentBehavior: "never",
        automaticallyAdjustContentInsets: false,
        showsVerticalScrollIndicator: false,
      }}
      header={
        <AppHeader
          title={plant.name}
          backLabel="Back to Explore"
          onBack={goBack}
          style={styles.header}
        />
      }
    >
      <AppCard padding={0} gap={0} radius="large" elevation="subtle" style={styles.hero}>
        <LibraryPlantImage image={plant.image} style={{ width: "100%", height: heroHeight }} iconSize={spacing[48]} />
        <View style={styles.heroCopy}>
          <AppText variant="heading1" accessibilityRole="header">{plant.name}</AppText>
          <AppText variant="bodyMedium" color="textSecondary" style={styles.scientific}>
            {plant.botanicalName}
          </AppText>
          <View style={styles.badges}>
            <AppBadge label={plant.category} icon={Tag} />
            <AppBadge label={`${plant.difficulty} care`} status={plant.difficulty === "Easy" ? "success" : "info"} icon={Leaf} />
            <AppBadge label={locationSummary} icon={MapPin} />
          </View>
        </View>
      </AppCard>

      <AppCard padding={16} gap={8} elevation="subtle">
        <AppText variant="heading3" accessibilityRole="header">Overview</AppText>
        <AppText variant="bodyMedium" color="textSecondary">{plant.description}</AppText>
      </AppCard>

      <AppCard padding={16} gap={12} elevation="subtle">
        <AppText variant="heading3" accessibilityRole="header">Care requirements</AppText>
        <RequirementRow
          icon={Droplets}
          label="Watering requirements"
          value={plant.watering}
          guidance={plant.wateringGuidance}
        />
        <AppDivider />
        <RequirementRow
          icon={Sun}
          label="Sunlight requirements"
          value={plant.sunlight}
          guidance={plant.sunlightGuidance}
        />
        <AppDivider />
        <RequirementRow
          icon={Leaf}
          label="Care difficulty"
          value={plant.difficulty}
        />
        <AppDivider />
        <RequirementRow
          icon={MapPin}
          label="Suitable location"
          value={locationSummary}
        />
        <AppDivider />
        <AppButton
          useNativePressableStyle
          fullWidth
          size="medium"
          variant="outline"
          label="View Complete Care Guide"
          leadingIcon={BookOpen}
          trailingIcon={ChevronRight}
          onPress={() => router.push({ pathname: "/explore/[slug]/care-guide", params: { slug: plant.slug } })}
        />
      </AppCard>

      <AppCard padding={16} gap={12} elevation="subtle">
        <AppText variant="heading3" accessibilityRole="header">Growing tips</AppText>
        <View style={styles.tipsList}>
          {plant.growingTips.map((tip) => (
            <View key={tip} style={styles.tipRow}>
              <View style={[styles.tipDot, { backgroundColor: colors.primary }]} aria-hidden />
              <AppText variant="bodySmall" color="textSecondary" style={styles.tipCopy}>
                {tip}
              </AppText>
            </View>
          ))}
        </View>
      </AppCard>

      <AddLibraryPlantSection userId={userId} plant={plant} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center" },
  content: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[8],
    paddingBottom: spacing[32],
    gap: spacing[16],
  },
  hero: { overflow: "hidden" },
  heroCopy: { padding: spacing[16], gap: spacing[4] },
  scientific: { fontStyle: "italic" },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: spacing[8], marginTop: spacing[8] },
  reqRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing[12] },
  iconTile: {
    width: spacing[40],
    height: spacing[40],
    borderRadius: radii.medium,
    alignItems: "center",
    justifyContent: "center",
  },
  reqCopy: { flex: 1, minWidth: 0, gap: 2 },
  tipsList: { gap: spacing[8] },
  tipRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing[12] },
  tipDot: { width: 6, height: 6, borderRadius: radii.pill, marginTop: 7 },
  tipCopy: { flex: 1, minWidth: 0 },
});
