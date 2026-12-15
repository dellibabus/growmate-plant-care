import type { CollectionPlant } from "@/features/garden/types";
import { gardenPreview } from "@/features/home/data/home-mock-data";

const previewBotanicalNames: Readonly<Record<string, string | undefined>> = {
  monstera: "Monstera deliciosa",
  "snake-plant": "Dracaena trifasciata",
  "golden-pothos": "Epipremnum aureum",
};

const indoorPreview: CollectionPlant[] = gardenPreview.flatMap((plant) => {
  const botanicalName = previewBotanicalNames[plant.id];
  return botanicalName ? [{ ...plant, botanicalName, category: "Indoor", location: "Indoor" }] : [];
});

export const mockGardenPlants: readonly CollectionPlant[] = [
  ...indoorPreview,
  {
    id: "peace-lily", name: "Peace Lily", botanicalName: "Spathiphyllum wallisii", category: "Indoor", location: "Indoor",
    image: require("../../../../assets/garden/peace-lily.jpg"), health: "attention", nextCare: "Water today",
  },
  {
    id: "english-lavender", name: "English Lavender", botanicalName: "Lavandula angustifolia", category: "Outdoor", location: "Outdoor",
    image: require("../../../../assets/garden/english-lavender.jpg"), health: "healthy", nextCare: "Check soil tomorrow",
  },
  {
    id: "french-marigold", name: "French Marigold", botanicalName: "Tagetes patula", category: "Outdoor", location: "Outdoor",
    image: require("../../../../assets/garden/french-marigold.jpg"), health: "attention", nextCare: "Check for spent blooms",
  },
  {
    id: "aloe-vera", name: "Aloe Vera", botanicalName: "Aloe vera", category: "Succulents",
    image: require("../../../../assets/garden/aloe-vera.jpg"), health: "healthy", nextCare: "Check soil in 8 days",
  },
  {
    id: "echeveria", name: "Echeveria", botanicalName: "Echeveria elegans", category: "Succulents",
    image: require("../../../../assets/garden/echeveria.jpg"), health: "healthy", nextCare: "Check soil in 6 days",
  },
  {
    id: "sweet-basil", name: "Sweet Basil", botanicalName: "Ocimum basilicum", category: "Herbs",
    image: require("../../../../assets/garden/sweet-basil.jpg"), health: "healthy", nextCare: "Check soil today",
  },
  {
    id: "rosemary", name: "Rosemary", botanicalName: "Salvia rosmarinus", category: "Herbs",
    image: require("../../../../assets/garden/rosemary.jpg"), health: "healthy", nextCare: "Check soil in 3 days",
  },
];

export const emptyGardenImage = gardenPreview[0].image;
