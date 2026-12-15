import { useRouter } from "expo-router";
import { CalendarDays, Check, ChevronDown, CircleAlert, CircleCheck, ListFilter, Sprout } from "lucide-react-native";
import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import { AppBottomSheet, AppButton, AppCard, AppEmptyState, AppErrorState, AppHeader, AppIconButton, AppLoader, AppScreen, AppText } from "@/components";
import { CareWeekSelector } from "@/features/garden/components/CareWeekSelector";
import { PlantPhoto } from "@/features/garden/components/GardenPlantCards";
import { careScheduleTasks, careStatusLabels, careTaskDate, careTypeLabels, filterCareTasks, groupCareTasks, tasksForDay, type CareScheduleTask, type CareStatus } from "@/features/garden/data/care-schedule";
import { formatLocalDate } from "@/features/garden/data/plant-care";
import { careKinds, type CareKind } from "@/features/garden/types";
import { useGardenCollection } from "@/features/garden/use-garden-collection";
import { completeGardenCare } from "@/store/garden";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const sections = [
  { status: "overdue", label: "Overdue" }, { status: "today", label: "Today’s Care" },
  { status: "upcoming", label: "Upcoming" }, { status: "completed", label: "Completed" },
] as const;

function CareSummary({ groups }: { groups: Record<CareStatus, CareScheduleTask[]> }) {
  const { colors } = useResolvedTheme();
  const metrics = [
    { status: "today", label: "Due Today", icon: CalendarDays, tone: colors.primary, tint: `${colors.primaryLight}30` },
    { status: "overdue", label: "Overdue", icon: CircleAlert, tone: colors.warningText, tint: `${colors.accent}32` },
    { status: "completed", label: "Completed", icon: CircleCheck, tone: colors.successText, tint: `${colors.success}22` },
  ] as const;

  return (
    <View style={styles.summary} accessibilityLiveRegion="polite">
      {metrics.map(({ status, label, icon: Icon, tone, tint }) => (
        <AppCard key={status} padding={12} gap={8} radius="large" style={styles.metric} accessible accessibilityLabel={`${label}, ${groups[status].length}`}>
          <View style={[styles.metricIcon, { backgroundColor: tint }]} aria-hidden><Icon size={20} color={tone} /></View>
          <AppText variant="heading3" weight={700}>{groups[status].length}</AppText>
          <AppText variant="caption" weight={600} color="textSecondary">{label}</AppText>
        </AppCard>
      ))}
    </View>
  );
}

function ScheduleTaskCard({ task, pending, onComplete }: { task: CareScheduleTask; pending: boolean; onComplete: () => void }) {
  const { colors } = useResolvedTheme();
  const completed = task.status === "completed";
  const tone = completed ? "successText" : task.status === "overdue" ? "warningText" : task.status === "today" ? "primary" : "textSecondary";
  const date = task.completedOn ?? task.dueDate;
  const dateLabel = date ? formatLocalDate(date) : task.status === "overdue" ? "Due date unavailable" : "No fixed date";
  const actionAvailable = task.status === "overdue" || task.status === "today" || (task.status === "upcoming" && !task.dueDate);

  return (
    <AppCard padding={12} gap={12} radius="large" style={[styles.task, completed && { backgroundColor: colors.background }]}>
      <PlantPhoto key={task.plant.photoUri} image={task.plant.image} photoUri={task.plant.photoUri} style={styles.thumbnail} />
      <View style={styles.taskCopy}>
        <AppText variant="bodySmall" weight={700}>{task.plant.name}</AppText>
        <AppText variant="caption" color="textSecondary">{task.label} · {dateLabel}</AppText>
        <AppText variant="caption" weight={700} color={tone}>{task.status === "upcoming" && !task.dueDate ? "Flexible" : careStatusLabels[task.status]}</AppText>
      </View>
      {completed ? <View style={[styles.done, { backgroundColor: `${colors.success}22` }]} aria-hidden><Check size={20} color={colors.successText} /></View>
        : actionAvailable && <AppIconButton useNativePressableStyle size="small" variant="outline" icon={Check}
          accessibilityLabel={`Complete ${task.label.toLowerCase()} for ${task.plant.name}`} loading={pending} onPress={onComplete} />}
    </AppCard>
  );
}

export function CareScheduleScreen({ userId, initialPlantId }: { userId: string; initialPlantId?: string }) {
  const router = useRouter();
  const { plants, today, loading, loadFailed } = useGardenCollection(userId);
  const [date, setDate] = useState<string>();
  const selectedDay = date ?? today;
  const [selectedPlant, setSelectedPlant] = useState(initialPlantId);
  const [selectedKind, setSelectedKind] = useState<CareKind>();
  const [filter, setFilter] = useState<"plant" | "task">();
  const [pending, setPending] = useState<string>();
  const pendingTask = useRef<string | undefined>(undefined);
  const [feedback, setFeedback] = useState<{ message: string; error?: true }>();
  const plant = plants.find(({ id }) => id === selectedPlant);
  const tasks = careScheduleTasks(plants, today);
  const kinds = careKinds.filter((kind) => tasks.some((task) => task.kind === kind));
  const kind = selectedKind && kinds.includes(selectedKind) ? selectedKind : undefined;
  const filtered = filterCareTasks(tasks, plant?.id, kind);
  const taskDates = new Set(filtered.map((task) => careTaskDate(task, today)));
  if (filtered.some((task) => task.status === "overdue")) taskDates.add(today);
  const groups = groupCareTasks(tasksForDay(filtered, selectedDay, today));

  async function markComplete(task: CareScheduleTask) {
    if (pendingTask.current || !task.taskKey) return;
    pendingTask.current = task.id;
    setPending(task.id);
    setFeedback(undefined);
    try {
      const completed = await completeGardenCare(userId, task.plant.id, task.taskKey);
      if (completed) setFeedback({ message: `${task.label} recorded for ${task.plant.name}.` });
    } catch {
      setFeedback({ message: "Couldn’t save care. Please try again.", error: true });
    } finally {
      pendingTask.current = undefined;
      setPending(undefined);
    }
  }

  function clearFilters() {
    setSelectedPlant(undefined);
    setSelectedKind(undefined);
  }

  const plantLabel = plant?.name ?? "All Plants";
  const kindLabel = kind ? careTypeLabels[kind] : "All Tasks";
  const choices = filter === "plant"
    ? [{ label: "All Plants", value: undefined }, ...plants.map(({ id, name }) => ({ label: name, value: id }))]
    : [{ label: "All Tasks", value: undefined }, ...kinds.map((value) => ({ label: careTypeLabels[value], value }))];

  function selectFilter(value?: string) {
    if (filter === "plant") setSelectedPlant(value);
    else setSelectedKind(kinds.find((option) => option === value));
    setFilter(undefined);
  }

  return (
    <AppScreen scrollable padded={false} contentStyle={styles.content}
      scrollProps={{ contentInsetAdjustmentBehavior: "never", automaticallyAdjustContentInsets: false }}
      header={
        <AppHeader title="Care Schedule" subtitle="Stay on top of your plant care." style={styles.header}
          onBack={() => router.canGoBack() ? router.back() : router.replace("/home")}
          rightActions={<AppIconButton useNativePressableStyle icon={CalendarDays} accessibilityLabel="Go to today" onPress={() => setDate(undefined)} />} />
      }
    >
      {loading ? <AppLoader label="Loading care schedule" /> : loadFailed ? (
        <AppErrorState title="Care schedule unavailable" message="Your garden couldn’t be loaded. Try opening the schedule again from Home." />
      ) : (
        <>
          <CareSummary groups={groupCareTasks(filtered)} />
          <CareWeekSelector selected={selectedDay} today={today} taskDates={taskDates} onSelect={setDate} />
          <View style={styles.filters}>
            <AppButton useNativePressableStyle size="small" variant="secondary" label={plantLabel} accessibilityLabel={`Filter plants, ${plantLabel}`}
              leadingIcon={Sprout} trailingIcon={ChevronDown} style={styles.filterButton} onPress={() => setFilter("plant")} />
            <AppButton useNativePressableStyle size="small" variant="secondary" label={kindLabel} accessibilityLabel={`Filter tasks, ${kindLabel}`}
              leadingIcon={ListFilter} trailingIcon={ChevronDown} style={styles.filterButton} onPress={() => setFilter("task")} />
          </View>
          {feedback && <AppText variant="bodySmall" weight={600} accessibilityLiveRegion="polite"
            accessibilityRole={feedback.error ? "alert" : undefined} color={feedback.error ? "errorText" : "successText"}>{feedback.message}</AppText>}

          {sections.every(({ status }) => groups[status].length === 0) ? (
            <AppCard padding={20} radius="large">
              <AppEmptyState icon={Sprout} title={plant || kind ? "No matching care tasks" : "No care scheduled"}
                message={plant || kind ? "Try another filter or date." : `Choose another date to browse reminders beyond ${formatLocalDate(selectedDay)}.`}
                action={plant || kind ? { label: "Clear filters", onPress: clearFilters, useNativePressableStyle: true, variant: "outline" } : undefined} />
            </AppCard>
          ) : sections.map(({ status, label }) => groups[status].length > 0 && (
            <View key={status} style={styles.section}>
              <AppText variant="heading3" accessibilityRole="header">{label}</AppText>
              {groups[status].map((task) => (
                <ScheduleTaskCard key={task.id} task={task} pending={pending === task.id} onComplete={() => { void markComplete(task); }} />
              ))}
            </View>
          ))}
        </>
      )}

      {filter && (
        <AppBottomSheet visible title={filter === "plant" ? "Filter by plant" : "Filter by task"} onClose={() => setFilter(undefined)} keyboardAware={false} animationType="none">
          {choices.map(({ label, value }) => {
            const active = value === (filter === "plant" ? plant?.id : kind);
            return <AppButton key={value ?? "all"} useNativePressableStyle fullWidth size="small" label={label}
              variant={active ? "primary" : "outline"} leadingIcon={active ? Check : undefined} accessibilityState={{ selected: active }}
              onPress={() => selectFilter(value)} />;
          })}
        </AppBottomSheet>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center" },
  content: {
    width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center", gap: spacing[16],
    paddingHorizontal: layout.screenPaddingHorizontal, paddingTop: spacing[8], paddingBottom: spacing[24],
  },
  summary: { flexDirection: "row", gap: spacing[8] },
  metric: { flex: 1, minWidth: 0 },
  metricIcon: { width: spacing[32], height: spacing[32], borderRadius: radii.medium, alignItems: "center", justifyContent: "center" },
  filters: { flexDirection: "row", gap: spacing[8] },
  filterButton: { flex: 1, minWidth: 0, paddingHorizontal: spacing[8] },
  section: { gap: spacing[8] },
  task: { flexDirection: "row", alignItems: "center", minHeight: 80 },
  thumbnail: { width: spacing[48], height: spacing[48], flexShrink: 0, borderRadius: radii.medium },
  taskCopy: { flex: 1, minWidth: 0, gap: spacing[4] },
  done: { minWidth: layout.minTouchTarget, height: layout.minTouchTarget, borderRadius: radii.pill, alignItems: "center", justifyContent: "center" },
});
