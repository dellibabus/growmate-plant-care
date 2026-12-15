import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { AppCard, AppIconButton, AppText } from "@/components";
import { ButtonSurface } from "@/components/ui/internal/ButtonSurface";
import { localDate, shiftCareDate } from "@/features/garden/data/plant-care";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const daysInWeek = 7;

function startOfWeek(value: string) {
  return shiftCareDate(value, -((localDate(value).getDay() + 6) % daysInWeek));
}

function weekLabel(start: string, end: string) {
  const first = localDate(start);
  const last = localDate(end);
  const short = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
  const full = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" });
  return `${(first.getFullYear() === last.getFullYear() ? short : full).format(first)} – ${full.format(last)}`;
}

type Props = { selected: string; today: string; taskDates: ReadonlySet<string>; onSelect: (date: string) => void };

export function CareWeekSelector({ selected, today, taskDates, onSelect }: Props) {
  const { colors } = useResolvedTheme();
  const [viewportWidth, setViewportWidth] = useState(0);
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const weekStart = startOfWeek(selected);
  const days = Array.from({ length: daysInWeek }, (_, index) => shiftCareDate(weekStart, index));
  const dayWidth = Math.max(layout.minTouchTarget, viewportWidth / daysInWeek);

  useEffect(() => {
    const offset = (Date.parse(selected) - Date.parse(weekStart)) / 86_400_000;
    const maxScroll = daysInWeek * dayWidth - viewportWidth;
    if (viewportWidth > 0 && maxScroll > 0) {
      list.current?.scrollTo({ x: Math.max(0, Math.min(maxScroll, (offset + 0.5) * dayWidth - viewportWidth / 2)), animated: false });
    }
  }, [dayWidth, selected, viewportWidth, weekStart]);

  return (
    <AppCard padding={0} gap={0} radius="large" accessibilityLabel="Weekly care calendar">
      <View style={styles.weekHeader}>
        <AppIconButton useNativePressableStyle size="small" icon={ChevronLeft} accessibilityLabel="Previous week"
          onPress={() => onSelect(shiftCareDate(selected, -daysInWeek))} />
        <AppText variant="bodySmall" weight={700} align="center" accessibilityLiveRegion="polite" style={styles.weekLabel}>
          {weekLabel(weekStart, days[daysInWeek - 1])}
        </AppText>
        <AppIconButton useNativePressableStyle size="small" icon={ChevronRight} accessibilityLabel="Next week"
          onPress={() => onSelect(shiftCareDate(selected, daysInWeek))} />
      </View>
      <View onLayout={({ nativeEvent }) => setViewportWidth(nativeEvent.layout.width)} style={styles.strip}>
        <ScrollView ref={list} horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false}>
          {days.map((day) => {
            const date = localDate(day);
            const active = day === selected;
            const isToday = day === today;
            const hasTasks = taskDates.has(day);
            return (
              <ButtonSurface key={day} useNativePressableStyle iconOnly size="small" variant="ghost"
                accessibilityLabel={`${isToday ? "Today, " : ""}${date.toLocaleDateString(undefined, { dateStyle: "full" })}`}
                accessibilityHint={hasTasks ? "Has care tasks" : undefined} accessibilityState={{ selected: active }} aria-pressed={active}
                onPress={() => onSelect(day)} style={[styles.day, { width: dayWidth }]}
                renderContent={() => (
                  <View style={[styles.dayFace,
                    active && { backgroundColor: colors.primary, borderColor: colors.primary },
                    !active && isToday && { borderColor: colors.primary },
                  ]}>
                    <AppText variant="caption" weight={600} color={active ? "onPrimary" : "textSecondary"}>
                      {date.toLocaleDateString(undefined, { weekday: "short" })}
                    </AppText>
                    <AppText variant="bodyMedium" weight={700} color={active ? "onPrimary" : "textPrimary"}>{date.getDate()}</AppText>
                    <View style={[styles.dot, hasTasks && { backgroundColor: active ? colors.onPrimary : colors.primary }]} aria-hidden />
                  </View>
                )}
              />
            );
          })}
        </ScrollView>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  weekHeader: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing[4] },
  weekLabel: { flex: 1, minWidth: 0 },
  strip: { paddingBottom: spacing[8] },
  day: { flexDirection: "column", paddingHorizontal: 0, paddingVertical: 0, borderWidth: 0 },
  dayFace: {
    width: "100%", maxWidth: spacing[48] - spacing[4], minHeight: spacing[64],
    borderRadius: radii.medium, borderWidth: 1, borderColor: "transparent", alignItems: "center", justifyContent: "center",
  },
  dot: { width: spacing[4], height: spacing[4], marginTop: spacing[4], borderRadius: radii.pill },
});
