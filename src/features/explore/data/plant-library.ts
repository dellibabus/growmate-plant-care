import type { ImageSourcePropType } from "react-native";

import type {
  CollectionPlant,
  NewPlant,
  PlantCategory,
} from "@/features/garden/types";

export type PlantLocation = NewPlant["location"];
export type WateringFrequency = NewPlant["watering"];
export type SunlightPreference = NewPlant["sunlight"];
export type CareDifficulty = "Easy" | "Moderate";

export type PlantCareGuide = {
  watering: {
    moistureGuidance: string;
    overwateringSigns: string;
    underwateringSigns: string;
  };
  sunlight: {
    placement: string;
  };
  soil: {
    soilType: string;
    drainage: string;
    potRecommendation: string;
  };
  climate?: {
    temperatureRange?: string;
    humidity?: string;
  };
  fertilizing: {
    guidance: string;
    isGeneralGuidance: boolean;
  };
  commonMistakes: readonly string[];
  seasonalNotes?: string;
};

export type LibraryPlant = {
  id: string;
  slug: string;
  name: string;
  botanicalName: string;
  category: PlantCategory;
  description: string;
  watering: WateringFrequency;
  wateringGuidance: string;
  sunlight: SunlightPreference;
  sunlightGuidance: string;
  difficulty: CareDifficulty;
  suitableLocations: readonly PlantLocation[];
  growingTips: readonly string[];
  careGuide: PlantCareGuide;
  image?: ImageSourcePropType;
  featured?: boolean;
};

export const exploreCategories = ["All Plants", "Indoor", "Outdoor", "Succulents", "Herbs"] as const;
export type ExploreCategoryFilter = (typeof exploreCategories)[number];

export const plantLibrary: readonly LibraryPlant[] = [
  {
    id: "lib-rubber-plant",
    slug: "rubber-plant",
    name: "Rubber Plant",
    botanicalName: "Ficus elastica",
    category: "Indoor",
    description: "A bold broadleaf houseplant prized for its glossy, deep-green foliage and upright indoor presence.",
    watering: "Every 4–7 days",
    wateringGuidance: "Water when the top 1–2 inches of potting mix feel dry; avoid letting roots sit in water.",
    sunlight: "Indirect sunlight",
    sunlightGuidance: "Thrives in bright, filtered indoor light; harsh direct afternoon sun can scorch leaves.",
    difficulty: "Easy",
    suitableLocations: ["Indoor"],
    growingTips: [
      "Wipe broad leaves occasionally with a damp cloth so dust does not block light.",
      "Rotate the pot every few weeks for balanced, upright growth.",
      "Use a well-draining indoor potting mix with perlite or bark.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Check soil 1–2 inches deep with a finger before watering; soil should feel barely damp, not wet.",
        overwateringSigns: "Yellowing lower leaves that drop easily, soft stems, or persistently soggy soil.",
        underwateringSigns: "Drooping leaves, curling margins, and dry soil pulling away from the pot edges.",
      },
      sunlight: {
        placement: "Place near an east-facing window or a few feet back from a bright south or west window.",
      },
      soil: {
        soilType: "Loamy, aerated indoor potting mix amended with perlite or pine bark.",
        drainage: "Fast-draining mix that retains light moisture without compacting.",
        potRecommendation: "Use a container with bottom drainage holes and empty excess saucer water after 15 minutes.",
      },
      climate: {
        temperatureRange: "65–80°F (18–27°C); avoid sudden cold drafts.",
        humidity: "Comfortable in average household humidity (40–55%).",
      },
      fertilizing: {
        guidance: "General guidance: Feed monthly with a diluted balanced liquid houseplant fertilizer during spring and summer.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Watering on a fixed calendar schedule when indoor soil is still wet.",
        "Moving the plant repeatedly between bright and dim spots, which can trigger leaf drop.",
      ],
      seasonalNotes: "Reduce watering frequency in autumn and winter when indoor growth naturally slows.",
    },
    image: require("../../../../assets/garden/rubber-plant.jpg"),
    featured: true,
  },
  {
    id: "lib-monstera",
    slug: "monstera",
    name: "Monstera",
    botanicalName: "Monstera deliciosa",
    category: "Indoor",
    description: "Iconic tropical climber known for its naturally split, heart-shaped leaves as it matures.",
    watering: "Every 4–7 days",
    wateringGuidance: "Allow the top inch or two of soil to dry slightly between thorough waterings.",
    sunlight: "Indirect sunlight",
    sunlightGuidance: "Prefers bright, indirect light; lower light slows new leaf fenestration.",
    difficulty: "Easy",
    suitableLocations: ["Indoor"],
    growingTips: [
      "Provide a moss pole or stake to support climbing stems as the plant grows.",
      "Ensure the pot has drainage holes to prevent root rot.",
      "Keep away from cold drafts and dry heater vents.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Soak evenly until water drains from the base, then wait until the top 2 inches dry out.",
        overwateringSigns: "Yellow leaves with dark brown patches, mushy stems, or fungus gnats around wet soil.",
        underwateringSigns: "Wilting foliage, crispy brown leaf edges, and very dry, lightweight soil.",
      },
      sunlight: {
        placement: "Bright, filtered light near an east window or behind a sheer curtain on a sunny window.",
      },
      soil: {
        soilType: "Chunky, airy indoor mix combining potting soil, perlite, and orchid bark.",
        drainage: "High aeration is essential so thick tropical roots receive oxygen.",
        potRecommendation: "Sturdy pot with drainage holes sized 1–2 inches wider than the root ball.",
      },
      climate: {
        temperatureRange: "65–85°F (18–29°C).",
        humidity: "Prefers moderate to high humidity (50%+), though adapts to standard indoor air.",
      },
      fertilizing: {
        guidance: "General guidance: Apply a diluted balanced liquid houseplant fertilizer every 4–6 weeks during spring and summer.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Keeping the plant in dim corners, which leads to leggy stems and unsplit leaves.",
        "Planting in dense garden soil that stays waterlogged indoors.",
      ],
      seasonalNotes: "Pause fertilizing and allow soil to dry slightly longer during winter.",
    },
    image: require("../../../../assets/home/monstera.jpg"),
  },
  {
    id: "lib-snake-plant",
    slug: "snake-plant",
    name: "Snake Plant",
    botanicalName: "Dracaena trifasciata",
    category: "Indoor",
    description: "Architectural upright foliage that tolerates missed waterings and adapts to a range of indoor rooms.",
    watering: "Weekly",
    wateringGuidance: "Let soil dry almost completely before watering; overwatering is the most common issue.",
    sunlight: "Low light",
    sunlightGuidance: "Tolerates low indoor light well, though growth is steadier in moderate indirect light.",
    difficulty: "Easy",
    suitableLocations: ["Indoor"],
    growingTips: [
      "Water less frequently during cooler months when growth slows.",
      "Choose a snug pot with fast-draining soil.",
      "Avoid pouring water directly into the center rosette of leaves.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Wait until the potting mix is dry at least halfway down the pot before watering again.",
        overwateringSigns: "Soft, yellowing, or mushy leaves collapsing at the soil line.",
        underwateringSigns: "Wrinkled, vertical creases on leaves and curled leaf tips.",
      },
      sunlight: {
        placement: "Adapts from low-light bedrooms and hallways to bright indirect windowsills.",
      },
      soil: {
        soilType: "Cactus, succulent, or gritty well-draining potting blend.",
        drainage: "Rapid drainage is critical to protect shallow rhizomes from rot.",
        potRecommendation: "Terracotta or breathable pot with generous drainage holes.",
      },
      climate: {
        temperatureRange: "60–85°F (16–29°C); protect from temperatures below 50°F (10°C).",
        humidity: "Tolerates dry indoor air easily.",
      },
      fertilizing: {
        guidance: "General guidance: Feed lightly once or twice during spring and summer with a diluted indoor fertilizer.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Watering weekly in winter without checking if the soil is actually dry.",
        "Using an oversized pot that holds excess moisture around roots.",
      ],
      seasonalNotes: "Can often go 2–4 weeks between waterings in low-light winter conditions.",
    },
    image: require("../../../../assets/home/snake-plant.jpg"),
  },
  {
    id: "lib-golden-pothos",
    slug: "golden-pothos",
    name: "Golden Pothos",
    botanicalName: "Epipremnum aureum",
    category: "Indoor",
    description: "Fast-growing trailing vine with marbled green and gold heart-shaped leaves.",
    watering: "Every 4–7 days",
    wateringGuidance: "Water when the top inch of soil feels dry or leaves begin to droop slightly.",
    sunlight: "Indirect sunlight",
    sunlightGuidance: "Medium to bright indirect light keeps golden variegation vibrant.",
    difficulty: "Easy",
    suitableLocations: ["Indoor"],
    growingTips: [
      "Trim leggy vines just below a leaf node to encourage fuller branching.",
      "Great for hanging planters, shelves, or trailing along a trellis.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Water thoroughly when the top 1–2 inches feel dry; let excess drain away completely.",
        overwateringSigns: "Yellowing leaves near the base, blackened stems, and persistently wet soil.",
        underwateringSigns: "Curling, limp leaves and dry brown tips.",
      },
      sunlight: {
        placement: "Bright or medium indirect light; handles lower light, though variegation may fade to solid green.",
      },
      soil: {
        soilType: "Standard all-purpose indoor potting mix with added perlite.",
        drainage: "Light, well-aerated mix that drains smoothly.",
        potRecommendation: "Hanging basket or pot with drainage holes; avoid decorative cachepots holding standing water.",
      },
      climate: {
        temperatureRange: "65–85°F (18–29°C).",
        humidity: "Average indoor humidity is sufficient.",
      },
      fertilizing: {
        guidance: "General guidance: Use a diluted liquid houseplant fertilizer every 4–6 weeks in spring and summer.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Leaving excess water trapped inside an outer decorative pot.",
        "Placing vines in harsh midday direct sun that bleaches leaves.",
      ],
      seasonalNotes: "Spring is ideal for pruning long vines and repotting rootbound plants.",
    },
    image: require("../../../../assets/home/golden-pothos.jpg"),
  },
  {
    id: "lib-peace-lily",
    slug: "peace-lily",
    name: "Peace Lily",
    botanicalName: "Spathiphyllum wallisii",
    category: "Indoor",
    description: "Graceful shade-tolerant houseplant producing white spathe blooms above lush dark foliage.",
    watering: "Every 2–3 days",
    wateringGuidance: "Keep potting soil lightly moist without becoming soggy; droopy leaves signal thirst.",
    sunlight: "Low light",
    sunlightGuidance: "Does well in low to medium indirect light away from direct sun.",
    difficulty: "Moderate",
    suitableLocations: ["Indoor"],
    growingTips: [
      "Use room-temperature water and empty saucers after watering.",
      "Remove spent flower stalks cleanly near the base.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Maintain evenly moist (not muddy) soil; water when the top inch begins to dry.",
        overwateringSigns: "Yellowing leaves and limp stems even when soil is wet.",
        underwateringSigns: "Dramatic drooping across the whole plant that perks up shortly after watering.",
      },
      sunlight: {
        placement: "Filtered, indirect light; medium light encourages more reliable blooming than deep shade.",
      },
      soil: {
        soilType: "Rich, moisture-retentive indoor potting mix with perlite for airflow.",
        drainage: "Must drain excess water freely so roots do not suffocate.",
        potRecommendation: "Pot with drainage holes to flush mineral salts periodically.",
      },
      climate: {
        temperatureRange: "65–80°F (18–27°C); sensitive to cold drafts.",
        humidity: "Appreciates moderate to higher indoor humidity (50%+); dry air can brown leaf tips.",
      },
      fertilizing: {
        guidance: "General guidance: Feed gently every 6 weeks in spring and summer with a diluted balanced fertilizer.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Waiting until the plant wilts heavily every single watering cycle, which stresses roots.",
        "Over-fertilizing, which can cause brown leaf-tip burn.",
      ],
      seasonalNotes: "Needs slightly less water in cooler months; clean leaves gently to support light absorption.",
    },
    image: require("../../../../assets/garden/peace-lily.jpg"),
  },
  {
    id: "lib-zz-plant",
    slug: "zz-plant",
    name: "ZZ Plant",
    botanicalName: "Zamioculcas zamiifolia",
    category: "Indoor",
    description: "Resilient foliage plant with waxy, dark-green leaflets and moisture-storing rhizomes.",
    watering: "Weekly",
    wateringGuidance: "Water sparingly only after the potting mix has dried out deeply.",
    sunlight: "Low light",
    sunlightGuidance: "Adapts well to low and medium indirect light indoors.",
    difficulty: "Easy",
    suitableLocations: ["Indoor"],
    growingTips: [
      "Rhizomes store water, making it forgiving if you travel.",
      "Use a breathable pot and fast-draining potting mix.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Allow the potting mix to dry thoroughly before watering; rhizomes store reserve moisture.",
        overwateringSigns: "Yellowing stems, mushy rhizomes, and soft darkened stem bases.",
        underwateringSigns: "Shriveled, wrinkled stems and leaflets dropping from drying stalks.",
      },
      sunlight: {
        placement: "Thrives in low to bright indirect indoor light; avoid intense direct sun.",
      },
      soil: {
        soilType: "Well-aerated potting mix blended with perlite or cactus mix.",
        drainage: "Fast-draining soil prevents water from pooling around underground rhizomes.",
        potRecommendation: "Any well-draining pot; terracotta helps dry soil faster if you tend to overwater.",
      },
      climate: {
        temperatureRange: "65–80°F (18–27°C).",
        humidity: "Does well in normal household humidity.",
      },
      fertilizing: {
        guidance: "General guidance: Feed lightly 2–3 times during spring and summer with a diluted indoor plant fertilizer.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Watering too often because the top layer looks dry while the lower pot is still wet.",
        "Leaving standing water in the saucer.",
      ],
      seasonalNotes: "Growth slows noticeably in winter; cut back watering to once every 3–4 weeks.",
    },
  },
  {
    id: "lib-spider-plant",
    slug: "spider-plant",
    name: "Spider Plant",
    botanicalName: "Chlorophytum comosum",
    category: "Indoor",
    description: "Arching ribbon-like foliage that produces cascading plantlets on slender stems.",
    watering: "Every 4–7 days",
    wateringGuidance: "Water evenly when the top inch of soil feels dry.",
    sunlight: "Indirect sunlight",
    sunlightGuidance: "Prefers bright, filtered light; direct sun may fade or tip-burn leaves.",
    difficulty: "Easy",
    suitableLocations: ["Indoor"],
    growingTips: [
      "Brown leaf tips can occur from dry air or mineral buildup in tap water.",
      "Repot when fleshy roots begin pushing above the soil surface.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Keep soil lightly moist during active growth, letting the top inch dry between waterings.",
        overwateringSigns: "Yellowing, limp outer leaves and dark rotting roots.",
        underwateringSigns: "Pale, folded leaves and dry crispy brown tips.",
      },
      sunlight: {
        placement: "Bright, indirect light near a window or in a well-lit hanging planter.",
      },
      soil: {
        soilType: "Loamy all-purpose indoor potting mix with perlite.",
        drainage: "Well-draining mix that avoids staying waterlogged.",
        potRecommendation: "Container with drainage holes; sturdy enough to support thick tuberous roots.",
      },
      climate: {
        temperatureRange: "60–80°F (16–27°C).",
        humidity: "Average indoor humidity works well.",
      },
      fertilizing: {
        guidance: "General guidance: Feed lightly once a month during spring and summer with a diluted general-purpose fertilizer.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Exposing foliage to hot, direct afternoon sun through glass.",
        "Letting mineral buildup accumulate in pots without occasional flushing.",
      ],
      seasonalNotes: "Produces the most runners (spiderettes) during brighter spring and summer months.",
    },
  },
  {
    id: "lib-english-lavender",
    slug: "english-lavender",
    name: "English Lavender",
    botanicalName: "Lavandula angustifolia",
    category: "Outdoor",
    description: "Fragrant Mediterranean subshrub with silvery foliage and purple summer flower spikes.",
    watering: "Every 4–7 days",
    wateringGuidance: "Water deeply once established only when the top few inches of soil are dry.",
    sunlight: "Direct sunlight",
    sunlightGuidance: "Needs full sun for at least 6 hours daily to flower abundantly.",
    difficulty: "Moderate",
    suitableLocations: ["Outdoor"],
    growingTips: [
      "Plant in gritty, fast-draining soil with good airflow.",
      "Lightly prune after blooming to keep a compact shape without cutting into bare wood.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Water new plants regularly to establish roots; once established, water deeply only when soil dries.",
        overwateringSigns: "Yellowing lower stems, wilting in wet soil, and root or crown rot.",
        underwateringSigns: "Drooping new flower stems and brittle, dried-out foliage in prolonged drought.",
      },
      sunlight: {
        placement: "Open, sunny outdoor garden bed, patio, or balcony receiving 6+ hours of direct sun.",
      },
      soil: {
        soilType: "Lean, sandy, or gritty neutral-to-alkaline soil.",
        drainage: "Excellent drainage is mandatory; wet clay soil quickly causes root rot.",
        potRecommendation: "Terracotta or breathable planter with large drainage holes if grown in containers.",
      },
      climate: {
        temperatureRange: "Hardy outdoors in temperate climates once established; thrives in warm, dry summers.",
        humidity: "Prefers low to moderate humidity with steady air circulation.",
      },
      fertilizing: {
        guidance: "General guidance: Usually needs little to no fertilizer; overly rich soil reduces fragrance and encourages weak stems.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Planting in heavy, wet soil or adding thick moisture-holding mulch against the stem.",
        "Pruning back hard into old leafless woody stems.",
      ],
      seasonalNotes: "Trim flower spikes and lightly shape green growth after summer blooming.",
    },
    image: require("../../../../assets/garden/english-lavender.jpg"),
  },
  {
    id: "lib-french-marigold",
    slug: "french-marigold",
    name: "French Marigold",
    botanicalName: "Tagetes patula",
    category: "Outdoor",
    description: "Cheerful outdoor flowering annual with ruffled golden-orange blooms throughout warm seasons.",
    watering: "Every 2–3 days",
    wateringGuidance: "Water at the soil base when the top inch dries, especially during warm weather.",
    sunlight: "Direct sunlight",
    sunlightGuidance: "Full direct sunlight produces the strongest stems and continuous blossoms.",
    difficulty: "Easy",
    suitableLocations: ["Outdoor"],
    growingTips: [
      "Deadhead faded blooms regularly to encourage fresh flower buds.",
      "Avoid wetting foliage late in the evening to reduce mildew risk.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Water at the base of the plant when the top inch of soil is dry; container plants dry faster in heat.",
        overwateringSigns: "Yellowing foliage, soft stems, and fungal rot near the base.",
        underwateringSigns: "Wilting blooms and drooping stems during hot afternoons.",
      },
      sunlight: {
        placement: "Full outdoor sun (at least 6 hours daily) for compact growth and dense flowering.",
      },
      soil: {
        soilType: "Moderately fertile, well-draining garden soil or outdoor potting mix.",
        drainage: "Drains excess rain or irrigation water readily.",
        potRecommendation: "Outdoor pots or window boxes with open drainage holes.",
      },
      climate: {
        temperatureRange: "Warm-season annual; thrives in warm spring through autumn temperatures and dies back with frost.",
        humidity: "Benefits from good airflow to keep foliage dry.",
      },
      fertilizing: {
        guidance: "General guidance: Light feeding every few weeks in containers supports continuous blooms; avoid excess nitrogen.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Overhead watering at night, which leaves foliage damp and invites powdery mildew.",
        "Leaving spent blooms on stems, which slows new flower production.",
      ],
      seasonalNotes: "Plant outdoors after the last spring frost for blooms lasting until autumn.",
    },
    image: require("../../../../assets/garden/french-marigold.jpg"),
  },
  {
    id: "lib-boston-fern",
    slug: "boston-fern",
    name: "Boston Fern",
    botanicalName: "Nephrolepis exaltata",
    category: "Outdoor",
    description: "Lush, feathery fronds suited to shaded porches or bright, humid indoor corners.",
    watering: "Every 2–3 days",
    wateringGuidance: "Keep soil consistently lightly moist; never allow the root ball to dry out completely.",
    sunlight: "Partial sunlight",
    sunlightGuidance: "Prefers dappled shade outdoors or bright indirect light indoors.",
    difficulty: "Moderate",
    suitableLocations: ["Indoor", "Outdoor"],
    growingTips: [
      "Benefits from higher ambient humidity and shelter from hot, drying winds.",
      "Trim away yellowing lower fronds at the base.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Check soil every couple of days and water whenever the surface feels just slightly damp.",
        overwateringSigns: "Darkening, mushy frond bases and stale, waterlogged potting mix.",
        underwateringSigns: "Pale, brittle fronds and heavy shedding of dried leaflets.",
      },
      sunlight: {
        placement: "Shaded porch, dappled garden canopy, or bright indoor spot out of harsh direct sun.",
      },
      soil: {
        soilType: "Organic, humus-rich potting mix containing peat-free coco coir or compost and perlite.",
        drainage: "Retains moisture evenly while draining excess water.",
        potRecommendation: "Hanging basket or container with drainage holes so roots never sit in stagnant water.",
      },
      climate: {
        temperatureRange: "60–75°F (16–24°C); bring indoors before temperatures dip near freezing.",
        humidity: "Thrives in higher humidity (50%+); keep away from heating vents.",
      },
      fertilizing: {
        guidance: "General guidance: Feed monthly in spring and summer with a half-strength balanced liquid fertilizer.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Letting the root ball dry out completely, causing rapid frond drop.",
        "Placing in dry, windy spots or direct midday sun.",
      ],
      seasonalNotes: "Expect slightly slower growth and occasional indoor leaf drop in dry winter air.",
    },
  },
  {
    id: "lib-aloe-vera",
    slug: "aloe-vera",
    name: "Aloe Vera",
    botanicalName: "Aloe vera",
    category: "Succulents",
    description: "Hardy rosette succulent with thick, gel-filled leaves suited to sunny windowsills or patios.",
    watering: "Weekly",
    wateringGuidance: "Soak thoroughly and let the soil dry completely before the next watering.",
    sunlight: "Direct sunlight",
    sunlightGuidance: "Thrives in bright light or gentle direct sun; acclimate gradually to intense outdoor sun.",
    difficulty: "Easy",
    suitableLocations: ["Indoor", "Outdoor"],
    growingTips: [
      "Plant in cactus or succulent potting mix with drainage holes.",
      "Protect from frost if kept outdoors.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Wait until the soil is completely dry throughout the pot, then water deeply until it drains.",
        overwateringSigns: "Soft, translucent, or brown mushy leaves drooping outward from the center.",
        underwateringSigns: "Thin, flattened, inward-curling leaves with dry brown tips.",
      },
      sunlight: {
        placement: "Bright sunny windowsill indoors or bright patio with gentle morning sun and afternoon shade.",
      },
      soil: {
        soilType: "Gritty cactus and succulent mix with coarse sand, pumice, or perlite.",
        drainage: "Very fast drainage is essential to keep fleshy roots dry between waterings.",
        potRecommendation: "Unglazed terracotta pot with a drainage hole helps moisture evaporate evenly.",
      },
      climate: {
        temperatureRange: "55–80°F (13–27°C); not frost tolerant.",
        humidity: "Prefers low to moderate humidity.",
      },
      fertilizing: {
        guidance: "General guidance: Feed sparingly once or twice in spring/summer with a diluted succulent fertilizer.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Watering before the lower soil has dried out completely.",
        "Moving an indoor aloe suddenly into intense full summer sun, causing sunburn.",
      ],
      seasonalNotes: "Water much less frequently in winter; bring potted outdoor plants inside before cold nights.",
    },
    image: require("../../../../assets/garden/aloe-vera.jpg"),
  },
  {
    id: "lib-echeveria",
    slug: "echeveria",
    name: "Echeveria",
    botanicalName: "Echeveria elegans",
    category: "Succulents",
    description: "Compact, rose-shaped succulent prized for powdery pastel leaves and neat geometric form.",
    watering: "Weekly",
    wateringGuidance: "Water around the soil line only after the potting mix dries out completely.",
    sunlight: "Direct sunlight",
    sunlightGuidance: "Needs plenty of bright light or direct morning sun to stay compact and colorful.",
    difficulty: "Easy",
    suitableLocations: ["Indoor", "Outdoor"],
    growingTips: [
      "Avoid water pooling between rosette leaves.",
      "Stretching stems usually indicate the plant wants brighter light.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Direct water onto the soil around the rosette only after the mix is bone dry.",
        overwateringSigns: "Translucent, swollen lower leaves that turn yellow or mushy and drop at a touch.",
        underwateringSigns: "Wrinkled, deflated leaves and dried lower leaves around the base.",
      },
      sunlight: {
        placement: "Brightest available windowsill (south or west) indoors, or sunny frost-free outdoor spot.",
      },
      soil: {
        soilType: "Mineral-rich cactus and succulent potting mix.",
        drainage: "Must drain rapidly without holding water around shallow roots.",
        potRecommendation: "Shallow pot with drainage hole; avoid closed glass terrariums.",
      },
      climate: {
        temperatureRange: "60–80°F (16–27°C); protect from freezing temperatures.",
        humidity: "Thrives in dry, airy conditions.",
      },
      fertilizing: {
        guidance: "General guidance: Optional light succulent fertilizer once in spring during active growth.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Spraying or misting water onto the rosette leaves, which removes protective farina and invites rot.",
        "Growing in low light, causing stretched (etiolated) stems.",
      ],
      seasonalNotes: "Reduce watering significantly during cool winter dormancy.",
    },
    image: require("../../../../assets/garden/echeveria.jpg"),
  },
  {
    id: "lib-jade-plant",
    slug: "jade-plant",
    name: "Jade Plant",
    botanicalName: "Crassula ovata",
    category: "Succulents",
    description: "Tree-like succulent with woody stems and plump, glossy jade-green oval leaves.",
    watering: "Weekly",
    wateringGuidance: "Allow the top half of the soil to dry out thoroughly between waterings.",
    sunlight: "Indirect sunlight",
    sunlightGuidance: "Bright indirect light with a few hours of gentle sun keeps growth sturdy.",
    difficulty: "Easy",
    suitableLocations: ["Indoor"],
    growingTips: [
      "Use a heavy pot to keep mature, top-heavy stems stable.",
      "Reduce watering significantly during winter.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Wait until soil is dry and leaves feel slightly less firm before watering deeply.",
        overwateringSigns: "Soft, dropping leaves and blackened or spongy stems.",
        underwateringSigns: "Thin, puckered, wrinkled leaves that lose their plump texture.",
      },
      sunlight: {
        placement: "Bright windowsill with 4+ hours of gentle sun or strong indirect light.",
      },
      soil: {
        soilType: "Coarse, fast-draining succulent potting mix.",
        drainage: "High drainage prevents moisture from lingering around stems.",
        potRecommendation: "Heavy ceramic or terracotta pot with drainage holes to balance top-heavy branches.",
      },
      climate: {
        temperatureRange: "65–75°F (18–24°C) in daytime; tolerates cooler nights indoors.",
        humidity: "Does best in average to dry indoor air.",
      },
      fertilizing: {
        guidance: "General guidance: Apply a diluted succulent fertilizer every 6–8 weeks in spring and summer.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Frequent small sips of water instead of deep infrequent soaking.",
        "Leaving in low light where stems stretch and weaken.",
      ],
      seasonalNotes: "Cooler, drier winter conditions help rest the plant between growing seasons.",
    },
  },
  {
    id: "lib-sweet-basil",
    slug: "sweet-basil",
    name: "Sweet Basil",
    botanicalName: "Ocimum basilicum",
    category: "Herbs",
    description: "Aromatic culinary herb with tender bright-green leaves ideal for sunny kitchens or patios.",
    watering: "Every 2–3 days",
    wateringGuidance: "Keep soil evenly moist when top soil dries slightly; avoid cold waterlogged roots.",
    sunlight: "Direct sunlight",
    sunlightGuidance: "Requires 6+ hours of bright direct sun or strong grow lighting.",
    difficulty: "Easy",
    suitableLocations: ["Indoor", "Outdoor"],
    growingTips: [
      "Pinch off top stem tips and flower buds to keep leaves tender and bushy.",
      "Harvest just above a pair of leaves so two new stems grow back.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Water at the soil base whenever the top inch dries out, especially in sunny containers.",
        overwateringSigns: "Yellowing lower leaves and stem darkening near wet soil.",
        underwateringSigns: "Rapid wilting of soft stems and leaves.",
      },
      sunlight: {
        placement: "Brightest south-facing windowsill indoors or sunny outdoor patio/garden bed.",
      },
      soil: {
        soilType: "Fertile, loose, well-draining potting mix or garden loam.",
        drainage: "Moist but never soggy; good drainage prevents damping off.",
        potRecommendation: "Medium-sized pot with drainage holes so roots stay evenly hydrated without pooling.",
      },
      climate: {
        temperatureRange: "65–85°F (18–29°C); very sensitive to cold drafts and frost.",
        humidity: "Average humidity with gentle airflow.",
      },
      fertilizing: {
        guidance: "General guidance: Feed lightly every 3–4 weeks with a gentle organic or herb fertilizer when harvesting heavily.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Allowing flower spikes to mature, which turns leaves bitter and slows leafy growth.",
        "Leaving plants outdoors when night temperatures drop below 50°F (10°C).",
      ],
      seasonalNotes: "Thrives in warm weather; indoor plants often need supplemental light during short winter days.",
    },
    image: require("../../../../assets/garden/sweet-basil.jpg"),
  },
  {
    id: "lib-rosemary",
    slug: "rosemary",
    name: "Rosemary",
    botanicalName: "Salvia rosmarinus",
    category: "Herbs",
    description: "Woody evergreen Mediterranean herb with fragrant, needle-like foliage.",
    watering: "Every 4–7 days",
    wateringGuidance: "Water when the top 1–2 inches of soil feel dry; prefers slightly drier roots than basil.",
    sunlight: "Direct sunlight",
    sunlightGuidance: "Needs full sun and good air circulation for strong essential-oil aroma.",
    difficulty: "Moderate",
    suitableLocations: ["Indoor", "Outdoor"],
    growingTips: [
      "Plant in sandy or gritty, well-draining soil.",
      "Trim stems lightly for cooking rather than hard-pruning woody bases.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Let the top 1–2 inches dry between waterings; do not keep roots constantly wet.",
        overwateringSigns: "Browning, soft needles dropping from stems and root rot.",
        underwateringSigns: "Dry, crispy, dull-gray needles that shatter when touched.",
      },
      sunlight: {
        placement: "Full outdoor sun (6–8 hours) or the brightest sunny window indoors with good airflow.",
      },
      soil: {
        soilType: "Sandy, gritty, well-draining herb or Mediterranean mix.",
        drainage: "Rapid drainage is critical to prevent root rot and powdery mildew.",
        potRecommendation: "Terracotta container with drainage holes helps excess moisture evaporate.",
      },
      climate: {
        temperatureRange: "60–80°F (16–27°C) ideal; tolerates light cool spells better than wet cold.",
        humidity: "Prefers low to moderate humidity with plenty of air movement.",
      },
      fertilizing: {
        guidance: "General guidance: Lightly feed once in spring; rosemary grows best in lean soil without heavy fertilizing.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Treating rosemary like moisture-loving herbs such as basil or mint.",
        "Keeping indoor plants in stagnant, dim corners where mildew develops.",
      ],
      seasonalNotes: "Bring potted plants into a bright, cool indoor spot before severe winter freezes.",
    },
    image: require("../../../../assets/garden/rosemary.jpg"),
  },
  {
    id: "lib-spearmint",
    slug: "spearmint",
    name: "Spearmint",
    botanicalName: "Mentha spicata",
    category: "Herbs",
    description: "Vigorous, refreshing culinary herb with textured green leaves and fast-spreading runners.",
    watering: "Every 2–3 days",
    wateringGuidance: "Prefers consistently moist, well-drained soil without standing water.",
    sunlight: "Partial sunlight",
    sunlightGuidance: "Grows happily in morning sun with light afternoon shade or bright windowsills.",
    difficulty: "Easy",
    suitableLocations: ["Indoor", "Outdoor"],
    growingTips: [
      "Grow in its own container so spreading roots do not crowd neighboring plants.",
      "Snip stems regularly to encourage fresh leaf production.",
    ],
    careGuide: {
      watering: {
        moistureGuidance: "Water whenever the top half-inch of soil begins to dry so roots stay cool and moist.",
        overwateringSigns: "Yellowing lower leaves and limp stems in saturated, airless pots.",
        underwateringSigns: "Drooping stem tips and curled, dry-edged leaves.",
      },
      sunlight: {
        placement: "Bright windowsill indoors or outdoor spot with morning sun and afternoon dappled shade.",
      },
      soil: {
        soilType: "Rich, moist potting mix or garden loam amended with compost.",
        drainage: "Holds moisture well while letting excess water escape.",
        potRecommendation: "Dedicated wide container with drainage holes to contain spreading underground runners.",
      },
      climate: {
        temperatureRange: "55–75°F (13–24°C); hardy outdoors in many temperate regions.",
        humidity: "Tolerates average to higher humidity.",
      },
      fertilizing: {
        guidance: "General guidance: Light balanced feeding every 4–6 weeks during spring and summer supports vigorous regrowth.",
        isGeneralGuidance: true,
      },
      commonMistakes: [
        "Planting directly in shared garden beds where runners overtake nearby herbs.",
        "Letting potted mint dry out completely during hot weather.",
      ],
      seasonalNotes: "Cut stems back in late autumn outdoors; fresh shoots emerge vigorously in spring.",
    },
    image: require("../../../../assets/garden/spearmint.jpg"),
  },
];

export function getFeaturedLibraryPlant(): LibraryPlant {
  return plantLibrary.find((plant) => plant.featured) ?? plantLibrary[0];
}

export function getLibraryPlantBySlug(slug?: string): LibraryPlant | undefined {
  if (!slug) return undefined;
  return plantLibrary.find((plant) => plant.slug === slug);
}

export function filterPlantLibrary(
  plants: readonly LibraryPlant[],
  query: string,
  category: ExploreCategoryFilter,
): LibraryPlant[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return plants.filter((plant) => {
    const matchesCategory = category === "All Plants" || plant.category === category;
    if (!matchesCategory) return false;
    if (terms.length === 0) return true;
    const searchable = `${plant.name} ${plant.botanicalName} ${plant.category}`.toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
}

function normalizePlantIdentity(value?: string): string {
  return value?.trim().toLowerCase() ?? "";
}

export function findExistingGardenPlant(
  libraryPlant: LibraryPlant,
  gardenPlants: readonly CollectionPlant[],
): CollectionPlant | undefined {
  const libName = normalizePlantIdentity(libraryPlant.name);
  const libBotanical = normalizePlantIdentity(libraryPlant.botanicalName);
  return gardenPlants.find((existing) => {
    if (existing.librarySlug && existing.librarySlug === libraryPlant.slug) return true;
    const existingName = normalizePlantIdentity(existing.name);
    const existingBotanical = normalizePlantIdentity(existing.botanicalName);
    return (
      existingName === libName ||
      (libBotanical !== "" && existingBotanical === libBotanical)
    );
  });
}

export function findLibraryPlantForGardenPlant(plant: CollectionPlant): LibraryPlant | undefined {
  if (plant.librarySlug) {
    const bySlug = getLibraryPlantBySlug(plant.librarySlug);
    if (bySlug) return bySlug;
  }
  const plantName = normalizePlantIdentity(plant.name);
  const plantBotanical = normalizePlantIdentity(plant.botanicalName);
  return plantLibrary.find((lib) => {
    const libName = normalizePlantIdentity(lib.name);
    const libBotanical = normalizePlantIdentity(lib.botanicalName);
    return libName === plantName || (plantBotanical !== "" && libBotanical === plantBotanical);
  });
}
