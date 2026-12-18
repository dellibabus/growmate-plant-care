import AsyncStorage from "@react-native-async-storage/async-storage";
import { randomUUID } from "expo-crypto";
import { z } from "zod";
import { create } from "zustand";

import { getLibraryPlantBySlug } from "@/features/explore/data/plant-library";
import { mockGardenPlants } from "@/features/garden/data/garden-mock-data";
import { currentCareTask, initialCare, localDateValue, nextCareLabel, nextScheduledCare } from "@/features/garden/data/plant-care";
import { removePlantPhoto, savePlantPhoto } from "@/features/garden/data/plant-photo";
import {
  careKinds,
  plantCategories,
  plantLocations,
  sunlightPreferences,
  wateringFrequencies,
  type CollectionPlant,
  type JournalEntry,
  type NewJournalEntry,
  type NewPlant,
  type PlantDetails,
} from "@/features/garden/types";

const plantDetailsSchema = z.object({
  name: z.string(), botanicalName: z.string().optional(), photoUri: z.string().optional(),
  librarySlug: z.string().optional(),
  category: z.enum(plantCategories), location: z.enum(plantLocations).optional(),
  watering: z.enum(wateringFrequencies).optional(), sunlight: z.enum(sunlightPreferences).optional(),
  dateAdded: z.iso.date().optional(),
});

const addedPlantSchema = plantDetailsSchema.extend({
  id: z.string(), health: z.enum(["healthy", "attention"]), nextCare: z.string(),
});

const completedCareSchema = z.object({
  kind: z.enum(careKinds), date: z.iso.date(),
  dueDate: z.iso.date().optional(), label: z.string().optional(),
});

const careSchema = completedCareSchema.extend({
  next: z.object({ kind: z.enum(careKinds), date: z.iso.date() }).optional(),
  history: z.array(completedCareSchema).optional(),
});

const journalEntrySchema = z.object({
  id: z.string().min(1),
  plantId: z.string().min(1),
  title: z.string().min(1),
  note: z.string().min(1),
  photoUri: z.string().optional(),
  date: z.iso.date(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

const gardenSchema = z.object({
  additions: z.array(addedPlantSchema), seedEdits: z.record(z.string(), plantDetailsSchema),
  deletedSeedIds: z.array(z.string()), care: z.record(z.string(), careSchema),
  seedCareDate: z.iso.date().optional(),
  journal: z.record(z.string(), z.array(journalEntrySchema)).optional(),
});

type GardenData = z.infer<typeof gardenSchema>;
type GardenState = { gardens: Partial<Record<string, GardenData>> };
type GardenChange = { next: GardenData; rollback?: () => void; removePhotoUris?: readonly (string | undefined)[] };

const emptyGarden: GardenData = { additions: [], seedEdits: {}, deletedSeedIds: [], care: {}, journal: {} };
export const useGardenStore = create<GardenState>()(() => ({ gardens: {} }));

const pendingReads = new Map<string, Promise<GardenData>>();
let writeQueue = Promise.resolve();

function storageKey(userId: string) {
  return `growmate-garden:${userId}`;
}

function publish(userId: string, data: GardenData) {
  useGardenStore.setState(({ gardens }) => ({ gardens: { ...gardens, [userId]: data } }));
}

function sortJournalEntries(entries: readonly JournalEntry[] = []): JournalEntry[] {
  return [...entries].sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date);
    return dateCompare !== 0 ? dateCompare : b.createdAt - a.createdAt;
  });
}

export function loadGarden(userId: string): Promise<GardenData> {
  const cached = useGardenStore.getState().gardens[userId];
  if (cached) return Promise.resolve(cached);

  const pending = pendingReads.get(userId);
  if (pending) return pending;

  const read = AsyncStorage.getItem(storageKey(userId)).then(async (saved) => {
    const value: unknown = saved === null ? emptyGarden : JSON.parse(saved);
    const garden = Array.isArray(value) ? { ...emptyGarden, additions: z.array(addedPlantSchema).parse(value) } : gardenSchema.parse(value);
    if (!garden.seedCareDate) {
      // Anchor the relative seed reminders once, so their dates do not move on reload.
      garden.seedCareDate = localDateValue();
      await AsyncStorage.setItem(storageKey(userId), JSON.stringify(garden)).catch(() => undefined);
    }
    publish(userId, garden);
    return garden;
  }).finally(() => pendingReads.delete(userId));

  pendingReads.set(userId, read);
  return read;
}

export function gardenPlants(garden = emptyGarden, today = localDateValue()): CollectionPlant[] {
  const seeds = mockGardenPlants.filter((plant) => !garden.deletedSeedIds.includes(plant.id)).map((plant) => ({
    ...plant, ...garden.seedEdits[plant.id],
  }));
  const seedDate = garden.seedCareDate ?? today;
  return [...garden.additions, ...seeds].map((plant) => {
    const libraryImage = plant.librarySlug ? getLibraryPlantBySlug(plant.librarySlug)?.image : undefined;
    const detail = {
      ...plant,
      image: ("image" in plant ? plant.image : undefined) ?? libraryImage,
      care: garden.care[plant.id],
      journal: sortJournalEntries(garden.journal?.[plant.id]),
      careStart: { date: plant.dateAdded ?? seedDate, label: plant.nextCare },
    };
    return { ...detail, health: detail.care ? "healthy" : detail.health, nextCare: nextCareLabel(detail, today) };
  });
}

function updateGarden(userId: string, change: (current: GardenData) => GardenChange | undefined | Promise<GardenChange | undefined>) {
  const save = writeQueue.then(async () => {
    const result = await change(await loadGarden(userId));
    if (!result) return false;
    try {
      await AsyncStorage.setItem(storageKey(userId), JSON.stringify(result.next));
    } catch (error) {
      result.rollback?.();
      throw error;
    }
    publish(userId, result.next);
    for (const uri of result.removePhotoUris ?? []) {
      if (uri) removePlantPhoto(uri);
    }
    return true;
  });
  // Serialize read-modify-write operations and allow retries after a failed write.
  writeQueue = save.then(() => undefined, () => undefined);
  return save;
}

export function addGardenPlant(userId: string, plant: NewPlant) {
  return updateGarden(userId, async (current) => {
    const id = randomUUID();
    const photo = plant.photoUri ? await savePlantPhoto(plant.photoUri, id) : undefined;
    const added = { ...plant, id, photoUri: photo?.uri, health: "healthy" as const, nextCare: initialCare(plant) ?? "" };
    return { next: { ...current, additions: [added, ...current.additions] }, rollback: photo?.rollback };
  });
}

export function editGardenPlant(userId: string, id: string, details: PlantDetails) {
  return updateGarden(userId, async (current) => {
    const plant = gardenPlants(current).find((item) => item.id === id);
    if (!plant) return undefined;

    const changedPhoto = details.photoUri !== plant.photoUri;
    const photo = changedPhoto && details.photoUri ? await savePlantPhoto(details.photoUri, randomUUID()) : undefined;
    const edited = { ...details, photoUri: changedPhoto ? photo?.uri : plant.photoUri };
    const added = current.additions.some((item) => item.id === id);
    const next = added
      ? { ...current, additions: current.additions.map((item) => item.id === id ? { ...item, ...edited, nextCare: initialCare(edited) ?? item.nextCare } : item) }
      : { ...current, seedEdits: { ...current.seedEdits, [id]: edited } };

    if (plant.care && plant.watering !== edited.watering && plant.care.kind === "water") {
      const schedule = nextScheduledCare({ ...plant, ...edited }, "water", plant.care.date);
      next.care = { ...current.care, [id]: { ...plant.care, next: schedule } };
    }
    return { next, rollback: photo?.rollback, removePhotoUris: changedPhoto ? [plant.photoUri] : undefined };
  });
}

export function deleteGardenPlant(userId: string, id: string) {
  return updateGarden(userId, (current) => {
    const plant = gardenPlants(current).find((item) => item.id === id);
    if (!plant) return undefined;

    const additions = current.additions.filter((item) => item.id !== id);
    const deletedSeedIds = additions.length === current.additions.length ? [...current.deletedSeedIds, id] : current.deletedSeedIds;
    const seedEdits = { ...current.seedEdits };
    const care = { ...current.care };
    const journal = { ...(current.journal ?? {}) };
    const journalPhotoUris = (journal[id] ?? []).map((entry) => entry.photoUri);
    delete seedEdits[id];
    delete care[id];
    delete journal[id];
    return {
      next: { ...current, additions, deletedSeedIds, seedEdits, care, journal },
      removePhotoUris: [plant.photoUri, ...journalPhotoUris],
    };
  });
}

export function completeGardenCare(userId: string, id: string, taskKey: string) {
  return updateGarden(userId, (current) => {
    const plant = gardenPlants(current).find((item) => item.id === id);
    const date = localDateValue();
    const task = plant && currentCareTask(plant, date);
    if (!plant || !task || task.key !== taskKey) return undefined;

    const previous = plant.care;
    const history = previous ? [
      { kind: previous.kind, date: previous.date, dueDate: previous.dueDate, label: previous.label },
      ...(previous.history ?? []),
    ] : undefined;
    const entry = { kind: task.kind, date, dueDate: task.dueDate, label: task.label, history, next: nextScheduledCare(plant, task.kind, date) };
    return { next: { ...current, care: { ...current.care, [id]: entry } } };
  });
}

export function addPlantJournalEntry(userId: string, plantId: string, input: NewJournalEntry) {
  const title = input.title.trim();
  const note = input.note.trim();
  if (!title || !note) return Promise.resolve(false);

  return updateGarden(userId, async (current) => {
    const plant = gardenPlants(current).find((item) => item.id === plantId);
    if (!plant) return undefined;

    const id = randomUUID();
    const photo = input.photoUri ? await savePlantPhoto(input.photoUri, randomUUID()) : undefined;
    const now = Date.now();
    const entry: JournalEntry = {
      id,
      plantId,
      title,
      note,
      photoUri: photo?.uri,
      date: input.date,
      createdAt: now,
      updatedAt: now,
    };
    const existing = current.journal?.[plantId] ?? [];
    const journal = {
      ...(current.journal ?? {}),
      [plantId]: sortJournalEntries([entry, ...existing]),
    };
    return { next: { ...current, journal }, rollback: photo?.rollback };
  });
}

export function editPlantJournalEntry(userId: string, plantId: string, entryId: string, input: NewJournalEntry) {
  const title = input.title.trim();
  const note = input.note.trim();
  if (!title || !note) return Promise.resolve(false);

  return updateGarden(userId, async (current) => {
    const existingEntries = current.journal?.[plantId];
    const target = existingEntries?.find((item) => item.id === entryId);
    if (!existingEntries || !target) return undefined;

    const changedPhoto = input.photoUri !== target.photoUri;
    const photo = changedPhoto && input.photoUri ? await savePlantPhoto(input.photoUri, randomUUID()) : undefined;
    const updated: JournalEntry = {
      ...target,
      title,
      note,
      photoUri: changedPhoto ? photo?.uri : target.photoUri,
      date: input.date,
      updatedAt: Date.now(),
    };
    const journal = {
      ...(current.journal ?? {}),
      [plantId]: sortJournalEntries(existingEntries.map((item) => (item.id === entryId ? updated : item))),
    };
    return {
      next: { ...current, journal },
      rollback: photo?.rollback,
      removePhotoUris: changedPhoto ? [target.photoUri] : undefined,
    };
  });
}

export function deletePlantJournalEntry(userId: string, plantId: string, entryId: string) {
  return updateGarden(userId, (current) => {
    const existingEntries = current.journal?.[plantId];
    const target = existingEntries?.find((item) => item.id === entryId);
    if (!existingEntries || !target) return undefined;

    const remaining = existingEntries.filter((item) => item.id !== entryId);
    const journal = { ...(current.journal ?? {}) };
    if (remaining.length > 0) journal[plantId] = remaining;
    else delete journal[plantId];

    return {
      next: { ...current, journal },
      removePhotoUris: [target.photoUri],
    };
  });
}
