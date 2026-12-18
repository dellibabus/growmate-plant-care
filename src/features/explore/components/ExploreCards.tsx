import ChevronRight from "lucide-react-native/icons/chevron-right";
import Droplets from "lucide-react-native/icons/droplets";
import Sparkles from "lucide-react-native/icons/sparkles";
import Sprout from "lucide-react-native/icons/sprout";
import Sun from "lucide-react-native/icons/sun";
import { useState } from "react";
import { Image, Pressable, StyleSheet, View, type ImageStyle, type StyleProp, type ViewStyle } from "react-native";

import { AppBadge, AppButton, AppCard, AppText } from "@/components";
import type { LibraryPlant } from "@/features/explore/data/plant-library";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export function LibraryPlantImage({
  image,
  style,
  iconSize = spacing[32],
}: {
  image?: LibraryPlant["image"];
  style: StyleProp<ImageStyle & ViewStyle>;
  iconSize?: number;
}) {
  const { colors } = useResolvedTheme();
  const [failed, setFailed] = useState(false);

  if (image && !failed) {
    return (
      <Image
        source={image}
        resizeMode="cover"
        style={[style, { backgroundColor: colors.border }]}
        onError={() => setFailed(true)}
        aria-hidden
      />
    );
  }

  return (
    <View style={[style, styles.fallback, { backgroundColor: colors.background }]} aria-hidden>
      <View style={[styles.fallbackRing, { borderColor: colors.borderStrong, backgroundColor: colors.surface }]}>
        <Sprout size={iconSize} color={colors.primary} />
      </View>
    </View>
  );
}

export function FeaturedPlantCard({
  plant,
  onOpen,
}: {
  plant: LibraryPlant;
  onOpen: (plant: LibraryPlant) => void;
}) {
  const { colors } = useResolvedTheme();

  return (
    <AppCard padding={0} gap={0} radius="large" elevation="subtle" style={styles.featuredCard}>
      <LibraryPlantImage image={plant.image} style={styles.featuredImage} iconSize={spacing[40]} />
      <View style={styles.featuredBody}>
        <View style={styles.featuredBadges}>
          <AppBadge label="Featured" status="warning" icon={Sparkles} />
          <AppBadge label={plant.category} />
        </View>
        <View style={styles.featuredCopy}>
          <AppText variant="heading2" accessibilityRole="header">
            {plant.name}
          </AppText>
          <AppText variant="caption" color="textSecondary" style={styles.scientific}>
            {plant.botanicalName}
          </AppText>
          <AppText variant="bodySmall" color="textSecondary" numberOfLines={3}>
            {plant.description}
          </AppText>
        </View>
        <View style={[styles.featuredFooter, { borderTopColor: colors.border }]}>
          <AppButton
            useNativePressableStyle
            variant="primary"
            size="medium"
            label="View Details"
            trailingIcon={ChevronRight}
            fullWidth
            onPress={() => onOpen(plant)}
          />
        </View>
      </View>
    </AppCard>
  );
}

export function ExplorePlantCard({
  plant,
  width,
  onOpen,
}: {
  plant: LibraryPlant;
  width: number;
  onOpen: (plant: LibraryPlant) => void;
}) {
  const { colors, typography } = useResolvedTheme();

  return (
    <Pressable
      cssInterop={false}
      accessibilityRole="button"
      accessibilityLabel={`${plant.name}, ${plant.botanicalName}, ${plant.category}, ${plant.watering}, ${plant.sunlight}. View details`}
      onPress={() => onOpen(plant)}
      style={({ pressed }) => [{ width }, pressed && styles.pressed]}
    >
      <AppCard padding={0} gap={0} radius="large" elevation="subtle" style={styles.gridCard}>
        <LibraryPlantImage image={plant.image} style={[styles.cover, { height: Math.round(width * 0.78) }]} />
        <View style={styles.gridCopy}>
          <View style={styles.badgeWrap}>
            <AppBadge label={plant.category} />
          </View>
          <View style={styles.nameBlock}>
            <AppText
              variant="bodySmall"
              weight={700}
              numberOfLines={2}
              style={{ minHeight: typography.bodySmall.lineHeight * 2 }}
            >
              {plant.name}
            </AppText>
            <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.scientific}>
              {plant.botanicalName}
            </AppText>
          </View>

          <View style={styles.metaRows}>
            <View style={styles.metaRow}>
              <Droplets size={13} color={colors.primary} aria-hidden />
              <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.metaText}>
                {plant.watering}
              </AppText>
            </View>
            <View style={styles.metaRow}>
              <Sun size={13} color={colors.warningText} aria-hidden />
              <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.metaText}>
                {plant.sunlight}
              </AppText>
            </View>
          </View>

          <View style={[styles.cardAction, { borderTopColor: colors.border }]}>
            <AppText variant="caption" weight={700} color="primary">
              View Details
            </AppText>
            <ChevronRight size={15} color={colors.primary} aria-hidden />
          </View>
        </View>
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.78 },
  fallback: { alignItems: "center", justifyContent: "center" },
  fallbackRing: {
    width: spacing[64],
    height: spacing[64],
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  featuredCard: { overflow: "hidden" },
  featuredImage: { width: "100%", height: 184 },
  featuredBody: { padding: spacing[16], gap: spacing[12] },
  featuredBadges: { flexDirection: "row", flexWrap: "wrap", gap: spacing[8] },
  featuredCopy: { gap: spacing[4] },
  featuredFooter: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing[12] },
  gridCard: { flex: 1, overflow: "hidden" },
  cover: { width: "100%" },
  gridCopy: { flex: 1, padding: spacing[12], gap: spacing[8] },
  badgeWrap: { alignSelf: "flex-start" },
  nameBlock: { gap: 2 },
  scientific: { fontStyle: "italic" },
  metaRows: { gap: 4, flex: 1, justifyContent: "flex-end" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: spacing[4] },
  metaText: { flex: 1, minWidth: 0 },
  cardAction: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing[8],
    minHeight: layout.minTouchTarget - spacing[16],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
