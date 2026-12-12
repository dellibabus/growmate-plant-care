import { create } from "zustand";

import type { ThemePreference } from "@/theme/tokens";

type PreferencesState = {
  themePreference: ThemePreference;
  setThemePreference: (themePreference: ThemePreference) => void;
};

export const usePreferences = create<PreferencesState>((set) => ({
  themePreference: "system",
  setThemePreference: (themePreference) => set({ themePreference }),
}));
