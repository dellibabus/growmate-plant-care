import { useRouter } from "expo-router";
import AlertTriangle from "lucide-react-native/icons/alert-triangle";
import BookOpen from "lucide-react-native/icons/book-open";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import Droplets from "lucide-react-native/icons/droplets";
import Layers from "lucide-react-native/icons/layers";
import Leaf from "lucide-react-native/icons/leaf";
import MapPin from "lucide-react-native/icons/map-pin";
import Sparkles from "lucide-react-native/icons/sparkles";
import Sun from "lucide-react-native/icons/sun";
import Tag from "lucide-react-native/icons/tag";
import Thermometer from "lucide-react-native/icons/thermometer";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { AppBadge, AppCard, AppDivider, AppHeader, AppScreen, AppText } from "@/components";
import type { AppIcon } from "@/components/types";
import { AddLibraryPlantSection } from "@/features/explore/components/AddLibraryPlantSheet";
import { LibraryPlantImage } from "@/features/explore/components/ExploreCards";
import type { LibraryPlant } from "@/features/explore/data/plant-library";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

function GuideSectionCard({
  icon: Icon,
  title,
  badge,
  children,
}: {
  icon: AppIcon;
  title: string;
  badge?: string;
  children: ReactNode;
}) {
  const { colors } = useResolvedTheme();

  return (
    <AppCard padding={16} gap={12} elevation="subtle">
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleGroup}>
          <View style={[styles.sectionIcon, { backgroundColor: colors.background, borderColor: colors.border }]} aria-hidden>
            <Icon size={18} color={colors.primary} />
          </View>
          <AppText variant="heading3" accessibilityRole="header" style={styles.sectionTitle}>
            {title}
          </AppText>
        </View>
        {badge && <AppBadge label={badge} />}
      </View>
      {children}
    </AppCard>
  );
}

function GuidePoint({ label, body }: { label: string; body: string }) {
  return (
    <View style={styles.point}>
      <AppText variant="label" color="textPrimary">{label}</AppText>
      <AppText variant="bodySmall" color="textSecondary">{body}</AppText>
    </View>
  );
}

function BulletList({ items, tone = "primary" }: { items: readonly string[]; tone?: "primary" | "warning" }) {
  const { colors } = useResolvedTheme();
  const dotColor = tone === "warning" ? colors.warningText : colors.primary;

  return (
    <View style={styles.bulletList}>
      {items.map((item) => (
        <View key={item} style={styles.bulletRow}>
          <View style={[styles.bulletDot, { backgroundColor: dotColor }]} aria-hidden />
          <AppText variant="bodySmall" color="textSecondary" style={styles.bulletText}>
            {item}
          </AppText>
        </View>
      ))}
    </View>
  );
}

export function PlantCareGuideScreen({ userId, plant }: { userId: string; plant: LibraryPlant }) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const { careGuide } = plant;
  const locationSummary = plant.suitableLocations.length === 2 ? "Indoor or Outdoor" : plant.suitableLocations[0];

  function goBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace({ pathname: "/explore/[slug]", params: { slug: plant.slug } });
  }

  const overviewItems = [
    { id: "water", label: "Watering", value: plant.watering, Icon: Droplets, tone: colors.primary, tint: `${colors.primaryLight}30` },
    { id: "sun", label: "Sunlight", value: plant.sunlight, Icon: Sun, tone: colors.warningText, tint: `${colors.accent}32` },
    { id: "difficulty", label: "Difficulty", value: `${plant.difficulty} care`, Icon: Leaf, tone: colors.successText, tint: `${colors.success}22` },
    { id: "location", label: "Location", value: locationSummary, Icon: MapPin, tone: colors.primary, tint: `${colors.primaryLight}30` },
  ] as const;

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
          title="Plant Care Guide"
          backLabel={`Back to ${plant.name}`}
          onBack={goBack}
          style={styles.header}
        />
      }
    >
      <AppCard padding={16} gap={12} radius="large" elevation="subtle" style={styles.plantHeaderCard}>
        <LibraryPlantImage image={plant.image} style={styles.plantThumb} />
        <View style={styles.plantHeaderMeta}>
          <AppText variant="heading2" accessibilityRole="header">{plant.name}</AppText>
          <AppText variant="bodySmall" color="textSecondary" style={styles.scientific}>
            {plant.botanicalName}
          </AppText>
          <View style={styles.badgeRow}>
            <AppBadge label={plant.category} icon={Tag} />
            <AppBadge label={plant.difficulty} status={plant.difficulty === "Easy" ? "success" : "info"} />
          </View>
        </View>
      </AppCard>

      <View style={styles.overviewSection}>
        <AppText variant="heading3" accessibilityRole="header">Care overview</AppText>
        <View style={styles.overviewGrid}>
          {overviewItems.map(({ id, label, value, Icon, tone, tint }) => (
            <AppCard key={id} padding={12} gap={8} radius="large" elevation="subtle" style={styles.overviewCard}>
              <View style={[styles.overviewIcon, { backgroundColor: tint }]} aria-hidden>
                <Icon size={18} color={tone} />
              </View>
              <AppText variant="caption" color="textSecondary">{label}</AppText>
              <AppText variant="bodySmall" weight={700}>{value}</AppText>
            </AppCard>
          ))}
        </View>
      </View>

      <GuideSectionCard icon={Droplets} title="Watering">
        <GuidePoint label={`Schedule · ${plant.watering}`} body={plant.wateringGuidance} />
        <AppDivider />
        <GuidePoint label="Soil moisture check" body={careGuide.watering.moistureGuidance} />
        <AppDivider />
        <GuidePoint label="Signs of overwatering" body={careGuide.watering.overwateringSigns} />
        <AppDivider />
        <GuidePoint label="Signs of underwatering" body={careGuide.watering.underwateringSigns} />
      </GuideSectionCard>

      <GuideSectionCard icon={Sun} title="Sunlight">
        <GuidePoint label={`Preference · ${plant.sunlight}`} body={plant.sunlightGuidance} />
        <AppDivider />
        <GuidePoint label="Placement recommendation" body={careGuide.sunlight.placement} />
      </GuideSectionCard>

      <GuideSectionCard icon={Layers} title="Soil & drainage">
        <GuidePoint label="Soil type" body={careGuide.soil.soilType} />
        <AppDivider />
        <GuidePoint label="Drainage needs" body={careGuide.soil.drainage} />
        <AppDivider />
        <GuidePoint label="Pot recommendation" body={careGuide.soil.potRecommendation} />
      </GuideSectionCard>

      {careGuide.climate && (careGuide.climate.temperatureRange || careGuide.climate.humidity) && (
        <GuideSectionCard icon={Thermometer} title="Temperature & humidity">
          {careGuide.climate.temperatureRange && (
            <GuidePoint label="Temperature" body={careGuide.climate.temperatureRange} />
          )}
          {careGuide.climate.temperatureRange && careGuide.climate.humidity && <AppDivider />}
          {careGuide.climate.humidity && (
            <GuidePoint label="Humidity" body={careGuide.climate.humidity} />
          )}
        </GuideSectionCard>
      )}

      <GuideSectionCard
        icon={Sparkles}
        title="Fertilizing"
        badge={careGuide.fertilizing.isGeneralGuidance ? "General guidance" : undefined}
      >
        <AppText variant="bodySmall" color="textSecondary">
          {careGuide.fertilizing.guidance}
        </AppText>
      </GuideSectionCard>

      <GuideSectionCard icon={BookOpen} title="Growing tips & mistakes">
        <View style={styles.subGroup}>
          <AppText variant="label" color="textPrimary">Practical growing tips</AppText>
          <BulletList items={plant.growingTips} tone="primary" />
        </View>
        <AppDivider />
        <View style={styles.subGroup}>
          <View style={styles.inlineHeader}>
            <AlertTriangle size={15} color={colors.warningText} aria-hidden />
            <AppText variant="label" color="textPrimary">Common care mistakes</AppText>
          </View>
          <BulletList items={careGuide.commonMistakes} tone="warning" />
        </View>
        {careGuide.seasonalNotes && (
          <>
            <AppDivider />
            <View style={styles.subGroup}>
              <View style={styles.inlineHeader}>
                <CalendarDays size={15} color={colors.primary} aria-hidden />
                <AppText variant="label" color="textPrimary">Seasonal notes</AppText>
              </View>
              <AppText variant="bodySmall" color="textSecondary">
                {careGuide.seasonalNotes}
              </AppText>
            </View>
          </>
        )}
      </GuideSectionCard>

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
  plantHeaderCard: {
    flexDirection: "row",
    alignItems: "center",
  },
  plantThumb: {
    width: 72,
    height: 72,
    borderRadius: radii.medium,
    flexShrink: 0,
  },
  plantHeaderMeta: {
    flex: 1,
    minWidth: 0,
    gap: spacing[4],
  },
  scientific: {
    fontStyle: "italic",
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[8],
    marginTop: spacing[4],
  },
  overviewSection: {
    gap: spacing[8],
  },
  overviewGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[8],
  },
  overviewCard: {
    flexBasis: "47%",
    flexGrow: 1,
    minWidth: 0,
  },
  overviewIcon: {
    width: spacing[32],
    height: spacing[32],
    borderRadius: radii.medium,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing[8],
  },
  sectionTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[12],
    flexShrink: 1,
  },
  sectionIcon: {
    width: spacing[32] + spacing[4],
    height: spacing[32] + spacing[4],
    borderRadius: radii.medium,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    flexShrink: 1,
  },
  point: {
    gap: 3,
  },
  subGroup: {
    gap: spacing[8],
  },
  inlineHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[8],
  },
  bulletList: {
    gap: spacing[8],
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[8],
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: radii.pill,
    marginTop: 7,
  },
  bulletText: {
    flex: 1,
    minWidth: 0,
  },
});
