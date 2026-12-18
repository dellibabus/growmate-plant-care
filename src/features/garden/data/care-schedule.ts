import { scheduledCareTask } from "@/features/garden/data/plant-care";
import type { CareKind, CollectionPlant, CompletedCare } from "@/features/garden/types";

export type CareStatus = "overdue" | "today" | "upcoming" | "completed";
export type CareScheduleTask = {
  id: string;
  plant: CollectionPlant;
  kind: CareKind;
  label: string;
  status: CareStatus;
  dueDate?: string;
  completedOn?: string;
  taskKey?: string;
};

export const careTypeLabels: Record<CareKind, string> = { water: "Watering", soil: "Soil checks", general: "Other care" };
export const careStatusLabels: Record<CareStatus, string> = { overdue: "Overdue", today: "Due today", upcoming: "Upcoming", completed: "Completed" };
export const careTaskLabels: Record<CareKind, string> = { water: "Watering", soil: "Soil check", general: "Care check" };

export function plantCompletedCare(plant: CollectionPlant): CompletedCare[] {
  return plant.care ? [plant.care, ...(plant.care.history ?? [])] : [];
}

export function careScheduleTasks(plants: readonly CollectionPlant[], today: string): CareScheduleTask[] {
  return plants.flatMap((plant) => {
    const next = scheduledCareTask(plant);
    const active: CareScheduleTask[] = next ? [{
      id: `${plant.id}:${next.key}`, plant, kind: next.kind, label: next.label ?? careTaskLabels[next.kind], dueDate: next.dueDate,
      taskKey: next.key,
      status: next.overdue || (next.dueDate && next.dueDate < today) ? "overdue" : next.dueDate === today ? "today" : "upcoming",
    }] : [];
    const history = plantCompletedCare(plant);
    return active.concat(history.map((entry, index) => ({
      id: `${plant.id}:done:${entry.date}:${index}`, plant, kind: entry.kind, label: entry.label ?? careTaskLabels[entry.kind],
      dueDate: entry.dueDate, completedOn: entry.date, status: "completed",
    })));
  });
}

export function filterCareTasks(tasks: readonly CareScheduleTask[], plantId?: string, kind?: CareKind) {
  return tasks.filter((task) => (!plantId || task.plant.id === plantId) && (!kind || task.kind === kind));
}

export function careTaskDate(task: CareScheduleTask, today: string) {
  return task.completedOn ?? task.dueDate ?? today;
}

export function tasksForDay(tasks: readonly CareScheduleTask[], date: string, today: string) {
  return tasks.filter((task) => careTaskDate(task, today) === date || (date === today && task.status === "overdue"));
}

export function groupCareTasks(tasks: readonly CareScheduleTask[]) {
  const groups: Record<CareStatus, CareScheduleTask[]> = { overdue: [], today: [], upcoming: [], completed: [] };
  for (const task of tasks) groups[task.status].push(task);
  groups.overdue.sort((first, second) => (first.dueDate ?? "").localeCompare(second.dueDate ?? ""));
  return groups;
}
