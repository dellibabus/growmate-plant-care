import { Check, CircleCheck, Sprout } from "lucide-react-native";
import { Image, StyleSheet, View } from "react-native";

import { AppCard, AppEmptyState, AppIconButton, AppText } from "@/components";
import { HomeSection } from "@/features/home/components/HomeSection";
import { todayTasks, type CareTask } from "@/features/home/data/home-mock-data";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type TaskState = { completedIds: ReadonlySet<string>; onComplete: (id: string) => void };

export function TodayCare({ completedIds, onComplete, onViewAll }: TaskState & { onViewAll: () => void }) {
  return (
    <HomeSection title="Today's care" onViewAll={onViewAll}>
      {completedIds.size === todayTasks.length ? (
        <AppCard padding={24} style={styles.empty} accessibilityLiveRegion="polite">
          <AppEmptyState icon={Sprout} title="All caught up" message="Your plants are cared for today. Enjoy a little time in your garden." />
        </AppCard>
      ) : <CareTaskList completedIds={completedIds} onComplete={onComplete} />}
    </HomeSection>
  );
}

export function CareTaskList({ completedIds, onComplete }: TaskState) {
  return (
    <View style={styles.list}>
      {todayTasks.map((task) => (
        <CareTaskRow
          key={task.id}
          task={task}
          completed={completedIds.has(task.id)}
          onComplete={onComplete}
        />
      ))}
    </View>
  );
}

function CareTaskRow({ task, completed, onComplete }: { task: CareTask; completed: boolean; onComplete: TaskState["onComplete"] }) {
  const { colors } = useResolvedTheme();
  const status = completed ? "Completed" : task.due;
  const tone = completed ? "successText" : task.due === "Overdue" ? "warningText" : "textSecondary";

  return (
    <AppCard padding={12} gap={12} radius="large" elevation="subtle" style={styles.row}>
      <Image source={task.plant.image} style={[styles.photo, { backgroundColor: colors.border }]} resizeMode="cover" aria-hidden />
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <AppText variant="bodySmall" weight={700}>{task.plant.name}</AppText>
        <AppText variant="caption" color="textSecondary">{task.care}</AppText>
        <AppText variant="caption" weight={600} color={tone}>{status}</AppText>
      </View>
      {completed ? (
        <View style={[styles.done, { backgroundColor: `${colors.success}1A` }]} aria-hidden>
          <CircleCheck size={20} color={colors.successText} />
        </View>
      ) : (
        <AppIconButton
          cssInterop={false}
          size="small"
          variant="secondary"
          icon={Check}
          accessibilityLabel={`Mark as done: ${task.plant.name} ${task.care.toLowerCase()}`}
          accessibilityHint="Completes this care task for today"
          onPress={() => onComplete(task.id)}
          style={[styles.done, { backgroundColor: colors.background }]}
        />
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing[8] },
  row: { flexDirection: "row", alignItems: "center" },
  photo: { width: 56, height: 56, flexShrink: 0, borderRadius: radii.medium },
  copy: { flex: 1, minWidth: 0 },
  done: {
    width: layout.minTouchTarget, minHeight: layout.minTouchTarget, flexShrink: 0,
    alignSelf: "center", alignItems: "center", justifyContent: "center", borderRadius: radii.pill,
  },
  empty: { alignItems: "center" },
});
