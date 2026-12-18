import CalendarDays from "lucide-react-native/icons/calendar-days";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Keyboard, Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import { Calendar, type CalendarProps } from "react-native-calendars";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppBottomSheet, AppButton, AppIconButton, AppText } from "@/components";
import { ButtonSurface } from "@/components/ui/internal/ButtonSurface";
import { formatLocalDate, localDateValue } from "@/features/garden/data/plant-care";
import { palettes } from "@/theme/colors";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const weekdays = Array.from({ length: 7 }, (_, day) => new Date(2024, 0, day + 7).toLocaleDateString(undefined, { weekday: "short" }));
const sheetPadding = spacing[12];
const sheetMaxWidth = 408;
const selectedFill = palettes.light.primary;
const selectedText = palettes.light.onPrimary;

type CalendarDayProps = ComponentProps<NonNullable<CalendarProps["dayComponent"]>>;
type DateSelection = { selected: string; month: string };

function localDate(value: string) {
  return new Date(`${value}T12:00:00`);
}

function monthStart(value: string) {
  return `${value.slice(0, 7)}-01`;
}

function CalendarDay({ date, marking, state, onPress, compact = false }: CalendarDayProps & { compact?: boolean }) {
  const { colors } = useResolvedTheme();
  if (!date) return null;

  const selected = !!marking?.selected;
  const today = state === "today";
  const disabled = state === "disabled";
  const day = localDate(date.dateString);
  const label = day.toLocaleDateString(undefined, { dateStyle: "full" });
  const textColor = selected ? undefined : today ? "primary" : disabled ? "textSecondary" : "textPrimary";

  return (
    <ButtonSurface
      useNativePressableStyle iconOnly size="small" variant="ghost"
      accessibilityLabel={today ? `Today, ${label}` : label}
      accessibilityState={{ selected }} aria-pressed={selected}
      disabled={disabled} onPress={() => onPress?.(date)}
      style={[styles.dayTarget, compact && styles.compactDay]}
      renderContent={() => (
        <View style={[
          styles.dayFace, compact && styles.compactFace,
          selected && { backgroundColor: selectedFill, borderColor: colors.primary },
          today && !selected && { backgroundColor: `${colors.primaryLight}35`, borderColor: colors.primary },
        ]}>
          {compact && <AppText variant="caption" color={textColor} style={selected && { color: selectedText }}>{weekdays[day.getDay()]}</AppText>}
          <AppText variant="label" color={textColor} weight={selected || today ? 700 : 500} style={selected && { color: selectedText }}>
            {date.day}
          </AppText>
          {today && selected && <View style={[styles.todayDot, { backgroundColor: palettes.light.primaryLight }]} />}
        </View>
      )}
    />
  );
}

function CompactCalendarDay(props: CalendarDayProps) {
  return <CalendarDay {...props} compact />;
}

function HiddenCalendarHeader() {
  return null;
}

export function DateAddedField({
  value,
  onChange,
  fieldLabel = "Date added",
}: {
  value?: string;
  onChange: (date: string) => void;
  fieldLabel?: string;
}) {
  const { colors, scheme } = useResolvedTheme();
  const { width } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const [draft, setDraft] = useState<DateSelection | null>(null);
  const pendingOpen = useRef<ReturnType<typeof Keyboard.addListener> | null>(null);
  const today = localDateValue();
  const label = value ? formatLocalDate(value) : "Choose a date";
  // Wrap each week when seven full-width touch targets cannot fit side by side.
  const compact = Math.min(width - left - right, sheetMaxWidth) - 2 * sheetPadding < 7 * layout.minTouchTarget;
  const calendarTheme = {
    calendarBackground: colors.surface,
    "stylesheet.calendar.main": {
      container: { backgroundColor: colors.surface },
      week: compact ? { ...styles.compactWeek, borderColor: colors.border } : styles.weekdays,
      dayContainer: compact ? styles.compactCell : styles.dayCell,
      emptyDayContainer: compact ? styles.compactCell : styles.dayCell,
    },
  };

  useEffect(() => () => pendingOpen.current?.remove(), []);

  function open() {
    function showCalendar() {
      pendingOpen.current?.remove();
      pendingOpen.current = null;
      const selected = value ?? today;
      setDraft({ selected, month: monthStart(selected) });
    }

    if (pendingOpen.current) return;
    if (Platform.OS !== "web" && Keyboard.isVisible()) {
      pendingOpen.current = Keyboard.addListener("keyboardDidHide", showCalendar);
      Keyboard.dismiss();
      return;
    }
    Keyboard.dismiss();
    showCalendar();
  }

  function shiftMonth(offset: number) {
    setDraft((current) => {
      if (!current) return null;
      const next = localDate(current.month);
      next.setMonth(next.getMonth() + offset);
      const month = localDateValue(next);
      return month >= "0001-01-01" && month <= today ? { ...current, month } : current;
    });
  }

  function close() {
    setDraft(null);
  }

  return (
    <View style={styles.field}>
      <AppText variant="label">{fieldLabel}</AppText>
      <AppButton
        useNativePressableStyle fullWidth variant="outline" leadingIcon={CalendarDays}
        label={label} accessibilityLabel={`${fieldLabel}, ${label}`} accessibilityHint="Opens the calendar"
        style={styles.dateButton} onPress={open}
      />
      {draft && (
        <AppBottomSheet
          visible title={fieldLabel} onClose={close} showCloseButton={false} keyboardAware={false}
          padding={sheetPadding} style={styles.sheet}
          footer={
            <View style={[styles.actions, { borderColor: colors.border }]}>
              <AppButton
                useNativePressableStyle size="small" variant="ghost" label="Today"
                onPress={() => setDraft({ selected: today, month: monthStart(today) })}
              />
              <AppButton useNativePressableStyle size="small" variant="outline" label="Cancel" onPress={close} style={styles.cancel} />
              <AppButton
                useNativePressableStyle size="small" label="Apply" disabled={draft.selected > today}
                onPress={() => { onChange(draft.selected); close(); }}
              />
            </View>
          }
        >
          <View style={styles.monthNavigation}>
            <AppIconButton
              useNativePressableStyle size="small" icon={ChevronLeft} accessibilityLabel="Previous month"
              disabled={draft.month <= "0001-01-01"} onPress={() => shiftMonth(-1)}
            />
            <AppText variant="bodyMedium" weight={700} align="center" accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.monthTitle}>
              {localDate(draft.month).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
            </AppText>
            <AppIconButton
              useNativePressableStyle size="small" icon={ChevronRight} accessibilityLabel="Next month"
              disabled={draft.month >= monthStart(today)} onPress={() => shiftMonth(1)}
            />
          </View>
          {!compact && (
            <View style={styles.weekdays} aria-hidden>
              {weekdays.map((weekday, index) => (
                <AppText key={index} variant="caption" weight={600} color="textSecondary" align="center" style={styles.weekday}>{weekday}</AppText>
              ))}
            </View>
          )}
          <Calendar
            key={`${scheme}-${compact}`} initialDate={draft.month} maxDate={today} hideExtraDays disableMonthChange
            testID="date-added-calendar"
            markedDates={{ [draft.selected]: { selected: true } }}
            onDayPress={({ dateString }) => setDraft((current) => current && ({ ...current, selected: dateString }))}
            customHeader={HiddenCalendarHeader} dayComponent={compact ? CompactCalendarDay : CalendarDay}
            theme={calendarTheme}
          />
        </AppBottomSheet>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing[8] },
  dateButton: { justifyContent: "flex-start", paddingHorizontal: spacing[12] },
  sheet: { maxWidth: sheetMaxWidth },
  monthNavigation: { flexDirection: "row", alignItems: "center", gap: spacing[4] },
  monthTitle: { flex: 1 },
  weekdays: { flexDirection: "row" },
  weekday: { flex: 1 },
  dayCell: { flex: 1, alignItems: "center" },
  compactWeek: { flexDirection: "row", flexWrap: "wrap", borderBottomWidth: StyleSheet.hairlineWidth },
  compactCell: { width: "25%", alignItems: "center" },
  dayTarget: { width: layout.minTouchTarget, paddingHorizontal: 0, paddingVertical: 0, borderWidth: 0, alignSelf: "center" },
  compactDay: { width: "100%" },
  dayFace: {
    width: spacing[40], minHeight: spacing[40], borderRadius: radii.pill,
    borderWidth: 1, borderColor: "transparent", alignItems: "center", justifyContent: "center",
  },
  compactFace: { width: "100%", borderRadius: radii.medium },
  todayDot: { position: "absolute", bottom: spacing[4], width: spacing[4], height: spacing[4], borderRadius: radii.pill },
  actions: { flexDirection: "row", alignItems: "center", gap: spacing[8], paddingTop: spacing[8], borderTopWidth: StyleSheet.hairlineWidth },
  cancel: { marginStart: "auto" },
});
