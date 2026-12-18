import { careScheduleTasks, type CareScheduleTask } from "@/features/garden/data/care-schedule";
import { formatLocalDate, shiftCareDate } from "@/features/garden/data/plant-care";
import type { CollectionPlant } from "@/features/garden/types";
import type { NotificationInboxState, NotificationPreferences } from "@/store/preferences";

export type NotificationFilter = "all" | "unread" | "care" | "updates";
export type NotificationGroup = "care" | "updates";

export type NotificationDestination =
  | { pathname: "/plant/[id]"; params: { id: string } }
  | { pathname: "/care-schedule"; params?: { plantId?: string } }
  | { pathname: "/garden" }
  | { pathname: "/profile" };

export type AppNotification = {
  id: string;
  group: NotificationGroup;
  categoryLabel: string;
  title: string;
  description: string;
  dateLabel: string;
  read: boolean;
  tone: "primary" | "warning" | "success" | "neutral";
  kind: "water" | "care" | "garden" | "general";
  destination: NotificationDestination;
};

function carePriority(task: CareScheduleTask): number {
  if (task.status === "overdue") return 0;
  if (task.status === "today") return 1;
  return 2;
}

function formatTaskSchedule(task: CareScheduleTask, today: string): string {
  if (task.status === "overdue") {
    return task.dueDate ? `Scheduled ${formatLocalDate(task.dueDate)}` : "Overdue in Care Schedule";
  }
  if (task.status === "today") {
    return `Today · ${formatLocalDate(today)}`;
  }
  return task.dueDate ? `Upcoming · ${formatLocalDate(task.dueDate)}` : "Upcoming in Care Schedule";
}

function careNotificationFromTask(task: CareScheduleTask, today: string): Omit<AppNotification, "read"> {
  const isWater = task.kind === "water";
  const categoryLabel = isWater ? "Watering reminder" : "Plant care reminder";

  let title: string;
  let description: string;
  let tone: AppNotification["tone"] = "primary";

  if (task.status === "overdue") {
    title = `${task.plant.name} · ${task.label} overdue`;
    description = "Scheduled care is overdue in your Care Schedule. Open to review or log care.";
    tone = "warning";
  } else if (task.status === "today") {
    title = `${task.plant.name} · ${task.label} due today`;
    description = "Scheduled for today in your Care Schedule.";
    tone = "primary";
  } else {
    title = `${task.plant.name} · Upcoming ${task.label.toLowerCase()}`;
    description = "Upcoming care task scheduled in your Care Schedule.";
    tone = "neutral";
  }

  return {
    id: `care:${task.id}`,
    group: "care",
    categoryLabel,
    title,
    description,
    dateLabel: formatTaskSchedule(task, today),
    tone,
    kind: isWater ? "water" : "care",
    destination: { pathname: "/plant/[id]", params: { id: task.plant.id } },
  };
}

export function buildNotifications({
  plants,
  today,
  preferences,
  inbox,
}: {
  plants: readonly CollectionPlant[];
  today: string;
  preferences: NotificationPreferences;
  inbox?: NotificationInboxState;
}): AppNotification[] {
  const readSet = new Set(inbox?.readIds ?? []);
  const dismissedSet = new Set(inbox?.dismissedIds ?? []);
  const upcomingCutoff = shiftCareDate(today, 3);

  const rawItems: Omit<AppNotification, "read">[] = [];

  const activeTasks = careScheduleTasks(plants, today)
    .filter((task) => {
      if (task.status === "completed") return false;
      if (task.kind === "water" && !preferences.wateringReminders) return false;
      if (task.kind !== "water" && !preferences.plantCareReminders) return false;
      if (task.status === "upcoming") {
        return !!task.dueDate && task.dueDate <= upcomingCutoff;
      }
      return true;
    })
    .sort((a, b) => {
      const rank = carePriority(a) - carePriority(b);
      if (rank !== 0) return rank;
      return (a.dueDate ?? "").localeCompare(b.dueDate ?? "");
    });

  for (const task of activeTasks) {
    rawItems.push(careNotificationFromTask(task, today));
  }

  const attentionCount = plants.filter((plant) => plant.health === "attention").length;
  if (attentionCount > 0) {
    rawItems.push({
      id: `garden:attention:${attentionCount}`,
      group: "updates",
      categoryLabel: "Garden update",
      title: `${attentionCount} ${attentionCount === 1 ? "plant needs" : "plants need"} attention`,
      description: "Review your Care Schedule to see which plants have due or overdue tasks.",
      dateLabel: `Today · ${formatLocalDate(today)}`,
      tone: "warning",
      kind: "garden",
      destination: { pathname: "/care-schedule" },
    });
  } else if (plants.length > 0) {
    rawItems.push({
      id: `garden:healthy:${plants.length}`,
      group: "updates",
      categoryLabel: "Garden update",
      title: `All ${plants.length} ${plants.length === 1 ? "plant looks" : "plants look"} healthy`,
      description: "No plants currently need attention in My Garden.",
      dateLabel: `Today · ${formatLocalDate(today)}`,
      tone: "success",
      kind: "garden",
      destination: { pathname: "/garden" },
    });
  }

  if (preferences.generalNotifications) {
    rawItems.push({
      id: "general:in-app-reminders",
      group: "updates",
      categoryLabel: "General notification",
      title: "In-app care reminders active",
      description: "Device push scheduling is not connected yet. Care schedule alerts appear here while in the app.",
      dateLabel: "App notice",
      tone: "neutral",
      kind: "general",
      destination: { pathname: "/profile" },
    });
  }

  return rawItems
    .filter((item) => !dismissedSet.has(item.id))
    .map((item) => ({ ...item, read: readSet.has(item.id) }));
}

export function filterNotifications(
  items: readonly AppNotification[],
  filter: NotificationFilter,
): AppNotification[] {
  if (filter === "all") return [...items];
  if (filter === "unread") return items.filter((item) => !item.read);
  return items.filter((item) => item.group === filter);
}
