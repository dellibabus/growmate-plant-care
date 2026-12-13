import type { ImageSourcePropType } from "react-native";

type PlantHealth = "healthy" | "attention";

export type GardenPlant = {
  id: string;
  name: string;
  image: ImageSourcePropType;
  health: PlantHealth;
  nextCare: string;
};

export type CareTask = {
  id: string;
  plant: GardenPlant;
  care: string;
  due: "Due today" | "Overdue";
  nextAfterCompletion: string;
};

const monstera: GardenPlant = {
  id: "monstera",
  name: "Monstera",
  image: require("../../../../assets/home/monstera.jpg"),
  health: "healthy",
  nextCare: "Water today",
};

const snakePlant: GardenPlant = {
  id: "snake-plant",
  name: "Snake Plant",
  image: require("../../../../assets/home/snake-plant.jpg"),
  health: "healthy",
  nextCare: "Water in 5 days",
};

const pothos: GardenPlant = {
  id: "golden-pothos",
  name: "Golden Pothos",
  image: require("../../../../assets/home/golden-pothos.jpg"),
  health: "attention",
  nextCare: "Soil check overdue",
};

export const gardenPreview = [monstera, snakePlant, pothos];
export const gardenStats = { total: 8, healthy: 6, attention: 2 } as const;

export const todayTasks: readonly CareTask[] = [
  { id: "water-monstera", plant: monstera, care: "Watering", due: "Due today", nextAfterCompletion: "Check soil in 6 days" },
  { id: "check-pothos-soil", plant: pothos, care: "Soil check", due: "Overdue", nextAfterCompletion: "Check soil in 3 days" },
];

export const overviewImage: ImageSourcePropType = require("../../../../assets/home/monstera-canopy.jpg");

export const gardeningTip = {
  title: "Check the soil before watering",
  body: "For a Monstera, feel the top inch of potting mix. If it still feels damp, give it another day and check again.",
};
