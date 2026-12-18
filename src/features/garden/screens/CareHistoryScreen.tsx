import { useRouter } from "expo-router";
import { BookOpen, CalendarDays, Check, CheckCircle2, Clock3, Droplets, Sprout, Tag } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppBadge, AppCard, AppEmptyState, AppHeader, AppScreen, AppText } from "@/components";
import type { AppIcon } from "@/components/types";
import { PlantPhoto } from "@/features/garden/components/GardenPlantCards";
import {
  buildCareHistory,
  filterCareHistory,
  formatCareHistoryDate,
  groupCareHistoryByDate,
  summarizeCareHistory,
  type CareHistoryEntry,
  type CareHistoryFilter,
} from "@/features/garden/data/care-history";
import { localDateValue } from "@/features/garden/data/plant-care";
import type { CareKind, CollectionPlant } from "@/features/garden/types";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const filterOptions: readonly { id: CareHistoryFilter; label: string; icon?: AppIcon }[] = [
  { id: "all", label: "All" },
  { id: "water", label: "Watering", icon: Droplets },
  { id: "soil", label: "Soil Checks", icon: Sprout },
  { id: "general", label: "Other Care", icon: Check },
];

function activityVisuals(kind: CareKind, colors: ReturnType<typeof useResolvedTheme>["colors"]) {
  if (kind === "water") {
    return { Icon: Droplets, tone: colors.primary, tint: `${colors.primaryLight}30` };
  }
  if (kind === "soil") {
    return { Icon: Sprout, tone: colors.successText, tint: `${colors.success}22` };
  }
  return { Icon: Check, tone: colors.warningText, tint: `${colors.accent}32` };
}

function PlantContextBanner({ plant, totalCount }: { plant: CollectionPlant; totalCount: number }) {
  return (
    <AppCard padding={16} gap={12} radius="large" elevation="subtle" style={styles.plantBanner}>
      <PlantPhoto key={plant.photoUri} image={plant.image} photoUri={plant.photoUri} style={styles.plantThumb} />
      <View style={styles.plantMeta}>
        <AppText variant="heading3" numberOfLines={2} accessibilityRole="header">
          {plant.name}
        </AppText>
        {!!plant.botanicalName && (
          <AppText variant="caption" color="textSecondary" numberOfLines={1} style={styles.scientific}>
            {plant.botanicalName}
          </AppText>
        )}
        <View style={styles.plantBadges}>
          <AppBadge label={plant.category} icon={Tag} />
          <AppBadge
            label={`${totalCount} ${totalCount === 1 ? "activity" : "activities"}`}
            status={totalCount > 0 ? "success" : "neutral"}
          />
        </View>
      </View>
    </AppCard>
  );
}

function HistorySummaryCards({ total, watering, soilChecks }: { total: number; watering: number; soilChecks: number }) {
  const { colors } = useResolvedTheme();
  const metrics = [
    { id: "total", label: "Total Completed", shortLabel: "Completed", count: total, Icon: CheckCircle2, tone: colors.successText, tint: `${colors.success}22` },
    { id: "water", label: "Watering Activities", shortLabel: "Watering", count: watering, Icon: Droplets, tone: colors.primary, tint: `${colors.primaryLight}30` },
    { id: "soil", label: "Soil Check Activities", shortLabel: "Soil Checks", count: soilChecks, Icon: Sprout, tone: colors.warningText, tint: `${colors.accent}32` },
  ] as const;

  return (
    <View style={styles.summaryRow} accessibilityLiveRegion="polite">
      {metrics.map(({ id, label, shortLabel, count, Icon, tone, tint }) => (
        <AppCard
          key={id}
          padding={12}
          gap={8}
          radius="large"
          elevation="subtle"
          style={styles.summaryCard}
          accessible
          accessibilityLabel={`${label}, ${count}`}
        >
          <View style={[styles.summaryIcon, { backgroundColor: tint }]} aria-hidden>
            <Icon size={18} color={tone} />
          </View>
          <AppText variant="heading3" weight={700}>{count}</AppText>
          <AppText variant="caption" weight={600} color="textSecondary" numberOfLines={2}>
            {shortLabel}
          </AppText>
        </AppCard>
      ))}
    </View>
  );
}

function TimelineItem({
  entry,
  plantName,
  isLast,
}: {
  entry: CareHistoryEntry;
  plantName: string;
  isLast: boolean;
}) {
  const { colors } = useResolvedTheme();
  const { Icon, tone, tint } = activityVisuals(entry.kind, colors);
  const completedDate = formatCareHistoryDate(entry.date);
  const dueDate = entry.dueDate ? formatCareHistoryDate(entry.dueDate) : undefined;

  return (
    <View style={styles.timelineRow}>
      <View style={styles.railColumn} aria-hidden>
        <View style={[styles.nodeCircle, { backgroundColor: tint, borderColor: colors.border }]}>
          <Icon size={16} color={tone} />
        </View>
        {!isLast && <View style={[styles.railLine, { backgroundColor: colors.borderStrong }]} />}
      </View>

      <View style={[styles.timelineCardWrap, !isLast && styles.timelineCardSpaced]}>
        <AppCard padding={16} gap={8} radius="large" elevation="subtle">
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleWrap}>
              <AppText variant="bodyMedium" weight={700}>
                {entry.title}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                {plantName}
              </AppText>
            </View>
            <AppBadge label={entry.categoryLabel} />
          </View>

          <View style={styles.metaList}>
            <View style={styles.metaItem}>
              <CalendarDays size={14} color={colors.textSecondary} aria-hidden />
              <AppText variant="bodySmall" color="textSecondary">
                Completed · {completedDate}
              </AppText>
            </View>

            {!!entry.completedTime && (
              <View style={styles.metaItem}>
                <Clock3 size={14} color={colors.textSecondary} aria-hidden />
                <AppText variant="caption" color="textSecondary">
                  Time · {entry.completedTime}
                </AppText>
              </View>
            )}

            {!!dueDate && (
              <View style={styles.metaItem}>
                <CheckCircle2 size={14} color={colors.successText} aria-hidden />
                <AppText variant="caption" color="textSecondary">
                  Scheduled due date · {dueDate}
                </AppText>
              </View>
            )}

            {!!entry.notes && (
              <AppText variant="bodySmall" color="textPrimary" style={styles.notes}>
                {entry.notes}
              </AppText>
            )}
          </View>
        </AppCard>
      </View>
    </View>
  );
}

export function CareHistoryScreen({ plant }: { plant: CollectionPlant }) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const [filter, setFilter] = useState<CareHistoryFilter>("all");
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

  const today = localDateValue();
  const entries = useMemo(() => buildCareHistory(plant), [plant]);
  const summary = useMemo(() => summarizeCareHistory(entries), [entries]);
  const filtered = useMemo(() => filterCareHistory(entries, filter), [entries, filter]);
  const groups = useMemo(() => groupCareHistoryByDate(filtered, today), [filtered, today]);

  function goBackToPlantDetails() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace({ pathname: "/plant/[id]", params: { id: plant.id } });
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
          title="Care History"
          subtitle="Track every completed care activity for your plant."
          backLabel="Back to Plant Details"
          onBack={goBackToPlantDetails}
          style={styles.header}
        />
      }
    >
      <PlantContextBanner plant={plant} totalCount={summary.total} />

      <HistorySummaryCards total={summary.total} watering={summary.watering} soilChecks={summary.soilChecks} />

      {entries.length === 0 ? (
        <AppCard padding={24} radius="large" elevation="subtle">
          <AppEmptyState
            icon={BookOpen}
            title="No care history yet"
            message="Completed plant care activities will appear here."
            action={{
              label: "Back to Plant Details",
              onPress: goBackToPlantDetails,
              variant: "primary",
              useNativePressableStyle: true,
            }}
          />
        </AppCard>
      ) : (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
            accessibilityRole="tablist"
            accessibilityLabel="Filter care history by activity type"
          >
            {filterOptions.map((option) => {
              const selected = option.id === filter;
              const OptionIcon = option.icon;
              return (
                <Pressable
                  key={option.id}
                  cssInterop={false}
                  accessibilityRole="tab"
                  accessibilityLabel={option.label}
                  accessibilityState={{ selected }}
                  aria-selected={selected}
                  onPress={() => setFilter(option.id)}
                  style={({ pressed }) => [
                    styles.filterChip,
                    {
                      backgroundColor: selected ? colors.primary : colors.surface,
                      borderColor: selected ? colors.primary : colors.borderStrong,
                      opacity: pressed ? (reduceMotion ? 1 : 0.78) : 1,
                    },
                  ]}
                >
                  {OptionIcon && (
                    <OptionIcon
                      size={16}
                      color={selected ? colors.onPrimary : colors.textSecondary}
                      aria-hidden
                    />
                  )}
                  <AppText
                    variant="label"
                    weight={selected ? 700 : 600}
                    color={selected ? "onPrimary" : "textPrimary"}
                    numberOfLines={1}
                  >
                    {option.label}
                  </AppText>
                  {selected && <Check size={14} color={colors.onPrimary} aria-hidden />}
                </Pressable>
              );
            })}
          </ScrollView>

          {groups.length === 0 ? (
            <AppCard padding={24} radius="large" elevation="subtle">
              <AppEmptyState
                icon={Sprout}
                title="No activities found"
                message="Try another activity filter to view completed care records."
                action={{
                  label: "Clear filters",
                  onPress: () => setFilter("all"),
                  variant: "outline",
                  useNativePressableStyle: true,
                }}
              />
            </AppCard>
          ) : (
            <View style={styles.groups}>
              {groups.map((group) => (
                <View key={group.id} style={styles.group}>
                  <View style={styles.groupHeader}>
                    <AppText variant="heading3" accessibilityRole="header">
                      {group.title}
                    </AppText>
                    <AppBadge label={`${group.items.length}`} />
                  </View>

                  <View>
                    {group.items.map((entry, index) => (
                      <TimelineItem
                        key={entry.id}
                        entry={entry}
                        plantName={plant.name}
                        isLast={index === group.items.length - 1}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}
        </>
      )}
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
  plantBanner: {
    flexDirection: "row",
    alignItems: "center",
  },
  plantThumb: {
    width: spacing[64],
    height: spacing[64],
    borderRadius: radii.medium,
    flexShrink: 0,
  },
  plantMeta: {
    flex: 1,
    minWidth: 0,
    gap: spacing[4],
  },
  scientific: {
    fontStyle: "italic",
  },
  plantBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[8],
    marginTop: spacing[4],
  },
  summaryRow: {
    flexDirection: "row",
    gap: spacing[8],
  },
  summaryCard: {
    flex: 1,
    minWidth: 0,
  },
  summaryIcon: {
    width: spacing[32],
    height: spacing[32],
    borderRadius: radii.medium,
    alignItems: "center",
    justifyContent: "center",
  },
  filterRow: {
    flexDirection: "row",
    gap: spacing[8],
    paddingVertical: spacing[4],
  },
  filterChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing[16],
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[8],
  },
  groups: {
    gap: spacing[20],
  },
  group: {
    gap: spacing[12],
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: spacing[12],
  },
  railColumn: {
    width: 36,
    alignItems: "center",
  },
  nodeCircle: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  railLine: {
    width: 2,
    flex: 1,
    minHeight: spacing[16],
    marginVertical: spacing[4],
    borderRadius: radii.pill,
  },
  timelineCardWrap: {
    flex: 1,
    minWidth: 0,
  },
  timelineCardSpaced: {
    paddingBottom: spacing[12],
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing[8],
  },
  cardTitleWrap: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  metaList: {
    gap: spacing[4],
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[8],
  },
  notes: {
    marginTop: spacing[4],
  },
});
