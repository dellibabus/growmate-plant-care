import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { ThemePreference } from "@/theme/theme";

type PreferencesState = {
  themePreference: ThemePreference;
  setThemePreference: (themePreference: ThemePreference) => void;
};

type PersistedPreferences = Pick<PreferencesState, "themePreference">;

const storage = createJSONStorage<PersistedPreferences>(() => ({
  getItem: (name) => AsyncStorage.getItem(name),
  // Keep the preference usable for this session when storage is unavailable.
  setItem: (name, value) => AsyncStorage.setItem(name, value).catch(() => undefined),
  removeItem: (name) => AsyncStorage.removeItem(name).catch(() => undefined),
}));

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      themePreference: "system",
      setThemePreference: (themePreference) => set({ themePreference }),
    }),
    {
      name: "growmate-preferences",
      storage,
      skipHydration: true,
      partialize: ({ themePreference }) => ({ themePreference }),
      merge: (persisted, current) => {
        const preference = (persisted as Partial<PersistedPreferences> | undefined)?.themePreference;
        if (preference === "light" || preference === "dark" || preference === "system") {
          return { ...current, themePreference: preference };
        }

        return current;
      },
    },
  ),
);

let hydration: Promise<void> | undefined;

export function hydratePreferences() {
  hydration ??= Promise.resolve(usePreferences.persist.rehydrate());
  return hydration;
}
