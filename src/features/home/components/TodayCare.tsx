import { Check, CircleCheck, Sprout } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { AppCard, AppEmptyState, AppIconButton, AppText } from "@/components";
import { PlantPhoto } from "@/features/garden/components/GardenPlantCards";
import { careStatusLabels, type CareScheduleTask } from "@/features/garden/data/care-schedule";
import { HomeSection } from "@/features/home/components/HomeSection";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type TaskState = { tasks: readonly CareScheduleTask[]; onComplete: (task: CareScheduleTask) => void };

export function TodayCare({ tasks, onComplete, onViewAll }: TaskState & { onViewAll: () => void }) {
  return (
    <HomeSection title="Today's care" onViewAll={onViewAll}>
      {tasks.every((task) => task.status === "completed") ? (
        <AppCard padding={24} style={styles.empty} accessibilityLiveRegion="polite">
          <AppEmptyState icon={Sprout} title="All caught up" message="Your plants are cared for today. Enjoy a little time in your garden." />
        </AppCard>
      ) : (
        <View style={styles.list}>
          {tasks.map((task) => <CareTaskRow key={task.id} task={task} onComplete={onComplete} />)}
        </View>
      )}
    </HomeSection>
  );
}

function CareTaskRow({ task, onComplete }: { task: CareScheduleTask; onComplete: TaskState["onComplete"] }) {
  const { colors } = useResolvedTheme();
  const completed = task.status === "completed";
  const tone = completed ? "successText" : task.status === "overdue" ? "warningText" : "textSecondary";

  return (
    <AppCard padding={12} gap={12} radius="large" elevation="subtle" style={styles.row}>
      <PlantPhoto key={task.plant.photoUri} image={task.plant.image} photoUri={task.plant.photoUri} style={styles.photo} />
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <AppText variant="bodySmall" weight={700}>{task.plant.name}</AppText>
        <AppText variant="caption" color="textSecondary">{task.label}</AppText>
        <AppText variant="caption" weight={600} color={tone}>{careStatusLabels[task.status]}</AppText>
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
          accessibilityLabel={`Mark as done: ${task.plant.name} ${task.label.toLowerCase()}`}
          accessibilityHint="Completes this care task for today"
          onPress={() => onComplete(task)}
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
