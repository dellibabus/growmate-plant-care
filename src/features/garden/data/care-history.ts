import { careTaskLabels, plantCompletedCare } from "@/features/garden/data/care-schedule";
import { formatLocalDate, localDate, shiftCareDate } from "@/features/garden/data/plant-care";
import type { CareKind, CollectionPlant } from "@/features/garden/types";

export type CareHistoryFilter = "all" | CareKind;

export type CareHistoryEntry = {
  id: string;
  kind: CareKind;
  title: string;
  categoryLabel: string;
  date?: string;
  dueDate?: string;
  completedTime?: string;
  notes?: string;
};

export type CareHistorySummary = {
  total: number;
  watering: number;
  soilChecks: number;
};

export type CareHistoryGroup = {
  id: "today" | "yesterday" | "earlier";
  title: "Today" | "Yesterday" | "Earlier";
  items: CareHistoryEntry[];
};

const categoryLabels: Record<CareKind, string> = {
  water: "Watering",
  soil: "Soil check",
  general: "Other care",
};

function isValidIsoDate(value?: string): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return !Number.isNaN(localDate(value).getTime());
}

export function formatCareHistoryDate(value?: string): string {
  if (!isValidIsoDate(value)) return "Date unavailable";
  return formatLocalDate(value);
}

export function buildCareHistory(plant: CollectionPlant): CareHistoryEntry[] {
  const raw = plantCompletedCare(plant).map((entry, index) => ({
    index,
    entry: {
      id: `${plant.id}:history:${entry.date || "unknown"}:${entry.kind}:${index}`,
      kind: entry.kind,
      title: entry.label?.trim() || careTaskLabels[entry.kind],
      categoryLabel: categoryLabels[entry.kind],
      date: isValidIsoDate(entry.date) ? entry.date : undefined,
      dueDate: isValidIsoDate(entry.dueDate) ? entry.dueDate : undefined,
    } satisfies CareHistoryEntry,
  }));

  raw.sort((a, b) => {
    const dateCompare = (b.entry.date ?? "").localeCompare(a.entry.date ?? "");
    return dateCompare !== 0 ? dateCompare : a.index - b.index;
  });

  return raw.map(({ entry }) => entry);
}

export function summarizeCareHistory(entries: readonly CareHistoryEntry[]): CareHistorySummary {
  let watering = 0;
  let soilChecks = 0;
  for (const entry of entries) {
    if (entry.kind === "water") watering += 1;
    else if (entry.kind === "soil") soilChecks += 1;
  }
  return { total: entries.length, watering, soilChecks };
}

export function filterCareHistory(entries: readonly CareHistoryEntry[], filter: CareHistoryFilter): CareHistoryEntry[] {
  if (filter === "all") return [...entries];
  return entries.filter((entry) => entry.kind === filter);
}

export function groupCareHistoryByDate(entries: readonly CareHistoryEntry[], today: string): CareHistoryGroup[] {
  const yesterday = shiftCareDate(today, -1);
  const todayItems: CareHistoryEntry[] = [];
  const yesterdayItems: CareHistoryEntry[] = [];
  const earlierItems: CareHistoryEntry[] = [];

  for (const entry of entries) {
    if (entry.date === today) todayItems.push(entry);
    else if (entry.date === yesterday) yesterdayItems.push(entry);
    else earlierItems.push(entry);
  }

  const groups: CareHistoryGroup[] = [];
  if (todayItems.length > 0) groups.push({ id: "today", title: "Today", items: todayItems });
  if (yesterdayItems.length > 0) groups.push({ id: "yesterday", title: "Yesterday", items: yesterdayItems });
  if (earlierItems.length > 0) groups.push({ id: "earlier", title: "Earlier", items: earlierItems });
  return groups;
}
