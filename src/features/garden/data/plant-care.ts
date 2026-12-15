import type { CareKind, CollectionPlant, PlantDetails } from "@/features/garden/types";
import { todayTasks } from "@/features/home/data/home-mock-data";

const wateringIntervals: Partial<Record<NonNullable<PlantDetails["watering"]>, number>> = {
  "Every day": 1, "Every 2–3 days": 2, "Every 4–7 days": 4, Weekly: 7,
};

export const careLabels: Record<CareKind, string> = { water: "Water Plant", soil: "Check Soil", general: "Mark Care Complete" };

export function localDateValue(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatLocalDate(value: string) {
  return localDate(value).toLocaleDateString(undefined, { dateStyle: "long" });
}

export function localDate(value: string) {
  return new Date(`${value}T12:00:00`);
}

export function shiftCareDate(value: string, days: number) {
  const next = localDate(value);
  next.setDate(next.getDate() + days);
  return localDateValue(next);
}

function taskKind(task: string): CareKind {
  if (/^water/i.test(task)) return "water";
  if (/^(check soil|soil check)/i.test(task)) return "soil";
  return "general";
}

export function initialCare(details: PlantDetails) {
  if (!details.watering) return undefined;
  return details.watering === "Custom / Not sure" ? "Check soil before watering" : `Water ${details.watering.toLowerCase()}`;
}

export function scheduledCareTask(plant: CollectionPlant) {
  if (plant.care) {
    const { next } = plant.care;
    return next ? { kind: next.kind, key: `${next.kind}:${next.date}`, dueDate: next.date } : undefined;
  }
  const label = plant.careStart?.label ?? plant.nextCare;
  if (!label) return undefined;

  const kind = taskKind(label);
  const anchor = plant.careStart?.date ?? plant.dateAdded ?? localDateValue();
  const relativeDays = label.match(/\bin (\d+) days?$/i)?.[1];
  const dueDate = relativeDays ? shiftCareDate(anchor, Number(relativeDays))
    : /\btomorrow$/i.test(label) ? shiftCareDate(anchor, 1)
    : /\btoday$/i.test(label) || (kind === "water" && plant.watering && wateringIntervals[plant.watering]) ? anchor
    : undefined;

  return { kind, key: "initial", dueDate, overdue: /\boverdue\b/i.test(label), label: kind === "general" ? label : undefined };
}

export function currentCareTask(plant: CollectionPlant, today = localDateValue()) {
  const task = scheduledCareTask(plant);
  return task && (!task.dueDate || task.dueDate <= today) ? task : undefined;
}

export function nextScheduledCare(plant: CollectionPlant, kind: CareKind, day: string) {
  const followUp = !plant.care ? todayTasks.find((task) => task.plant.id === plant.id)?.nextAfterCompletion : undefined;
  const intervals = plant.watering && wateringIntervals[plant.watering];
  const knownDays = followUp?.match(/\bin (\d+) days?$/i)?.[1];
  const days = kind === "water" && intervals ? intervals : knownDays ? Number(knownDays) : undefined;
  if (!days) return undefined;

  return { kind: kind === "water" && intervals ? "water" as const : taskKind(followUp ?? ""), date: shiftCareDate(day, days) };
}

export function nextCareLabel(plant: CollectionPlant, today = localDateValue()) {
  const next = scheduledCareTask(plant);
  if (!next?.dueDate) return plant.care ? "No reminder scheduled" : plant.careStart?.label ?? plant.nextCare;

  const days = (Date.parse(next.dueDate) - Date.parse(today)) / 86_400_000;
  const action = next.kind === "water" ? "Water" : next.kind === "soil" ? "Check soil" : "Care check";
  if (days === 1) return `${action} tomorrow`;
  if (days > 1) return `${action} in ${days} days`;
  return days === 0 ? `${action} today` : `${action} · overdue`;
}

export function wateringReminder(plant: CollectionPlant) {
  const task = scheduledCareTask(plant);
  return task?.kind === "water" && task.dueDate ? formatLocalDate(task.dueDate) : undefined;
}
