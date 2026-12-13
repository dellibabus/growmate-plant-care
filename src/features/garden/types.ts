import type { GardenPlant } from "@/features/home/data/home-mock-data";

export const plantCategories = ["Indoor", "Outdoor", "Succulents", "Herbs"] as const;
export type PlantCategory = (typeof plantCategories)[number];
export type GardenFilter = "All" | PlantCategory;
export type GardenView = "grid" | "list";

export type CollectionPlant = GardenPlant & {
  botanicalName: string;
  category: PlantCategory;
};
