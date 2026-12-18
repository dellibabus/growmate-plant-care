import type { GardenPlant } from "@/features/home/data/home-mock-data";

export const plantCategories = ["Indoor", "Outdoor", "Succulents", "Herbs"] as const;
export type PlantCategory = (typeof plantCategories)[number];
export type GardenFilter = "All" | PlantCategory;
export type GardenView = "grid" | "list";

export type JournalEntry = {
  id: string;
  plantId: string;
  title: string;
  note: string;
  photoUri?: string;
  date: string;
  createdAt: number;
  updatedAt: number;
};

export type NewJournalEntry = {
  title: string;
  note: string;
  photoUri?: string;
  date: string;
};

export type CollectionPlant = Omit<GardenPlant, "image"> & {
  image?: GardenPlant["image"];
  photoUri?: string;
  librarySlug?: string;
  botanicalName?: string;
  category: PlantCategory;
  location?: (typeof plantLocations)[number];
  watering?: (typeof wateringFrequencies)[number];
  sunlight?: (typeof sunlightPreferences)[number];
  dateAdded?: string;
  careStart?: { date: string; label: string };
  care?: CareCompletion;
  journal?: readonly JournalEntry[];
};

export const plantLocations = ["Indoor", "Outdoor"] as const;
export const wateringFrequencies = ["Every day", "Every 2–3 days", "Every 4–7 days", "Weekly", "Custom / Not sure"] as const;
export const sunlightPreferences = ["Low light", "Indirect sunlight", "Partial sunlight", "Direct sunlight"] as const;

export const careKinds = ["water", "soil", "general"] as const;
export type CareKind = (typeof careKinds)[number];
export type CompletedCare = { kind: CareKind; date: string; dueDate?: string; label?: string };
export type CareCompletion = CompletedCare & { next?: { kind: CareKind; date: string }; history?: CompletedCare[] };
export type PlantDetails = Pick<CollectionPlant, "name" | "botanicalName" | "category" | "photoUri" | "librarySlug" | "location" | "watering" | "sunlight" | "dateAdded">;
export type NewPlant = PlantDetails & Required<Pick<PlantDetails, "location" | "watering" | "sunlight" | "dateAdded">>;
