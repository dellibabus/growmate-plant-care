export type OnboardingVisualKey = "welcome" | "understand" | "grow";

export type OnboardingSlide = {
  id: string;
  visualKey: OnboardingVisualKey;
  eyebrow: string;
  title: string;
  description: string;
};

export const ONBOARDING_SLIDES: readonly OnboardingSlide[] = [
  {
    id: "welcome",
    visualKey: "welcome",
    eyebrow: "Botanical Companion",
    title: "Welcome to GrowMate",
    description: "Your personal companion for growing healthier, happier plants.",
  },
  {
    id: "understand",
    visualKey: "understand",
    eyebrow: "Smart Plant Care",
    title: "Understand Your Plants",
    description: "Discover what your plants need, from watering and sunlight to everyday care.",
  },
  {
    id: "grow",
    visualKey: "grow",
    eyebrow: "Daily Routines",
    title: "Grow a Greener Life",
    description: "Build your garden, track plant growth, and never miss an important care routine.",
  },
] as const;
