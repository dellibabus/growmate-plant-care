import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { GardenView } from "@/features/garden/types";
import type { ThemePreference } from "@/theme/theme";

export type NotificationPreferences = {
  wateringReminders: boolean;
  plantCareReminders: boolean;
  generalNotifications: boolean;
};

export type NotificationInboxState = {
  readIds: string[];
  dismissedIds: string[];
};

const emptyInbox: NotificationInboxState = { readIds: [], dismissedIds: [] };

type PreferencesState = {
  themePreference: ThemePreference;
  defaultGardenView: GardenView;
  notifications: NotificationPreferences;
  notificationInbox: Partial<Record<string, NotificationInboxState>>;
  setThemePreference: (themePreference: ThemePreference) => void;
  setDefaultGardenView: (defaultGardenView: GardenView) => void;
  setNotificationPreference: (key: keyof NotificationPreferences, value: boolean) => void;
  markNotificationRead: (userId: string, id: string) => void;
  markAllNotificationsRead: (userId: string, ids: readonly string[]) => void;
  dismissNotification: (userId: string, id: string) => void;
};

type PersistedPreferences = Pick<
  PreferencesState,
  "themePreference" | "defaultGardenView" | "notifications" | "notificationInbox"
>;

const defaultNotifications: NotificationPreferences = {
  wateringReminders: true,
  plantCareReminders: true,
  generalNotifications: false,
};

const storage = createJSONStorage<PersistedPreferences>(() => ({
  getItem: (name) => AsyncStorage.getItem(name),
  // Keep the preference usable for this session when storage is unavailable.
  setItem: (name, value) => AsyncStorage.setItem(name, value).catch(() => undefined),
  removeItem: (name) => AsyncStorage.removeItem(name).catch(() => undefined),
}));

function uniqueIds(ids: readonly string[]): string[] {
  return Array.from(new Set(ids.filter((id) => typeof id === "string" && id.length > 0)));
}

function normalizeInbox(raw: unknown): Partial<Record<string, NotificationInboxState>> {
  if (!raw || typeof raw !== "object") return {};
  const result: Partial<Record<string, NotificationInboxState>> = {};
  for (const [userId, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== "object") continue;
    const entry = value as Partial<NotificationInboxState>;
    result[userId] = {
      readIds: Array.isArray(entry.readIds) ? uniqueIds(entry.readIds) : [],
      dismissedIds: Array.isArray(entry.dismissedIds) ? uniqueIds(entry.dismissedIds) : [],
    };
  }
  return result;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      themePreference: "system",
      defaultGardenView: "grid",
      notifications: defaultNotifications,
      notificationInbox: {},
      setThemePreference: (themePreference) => set({ themePreference }),
      setDefaultGardenView: (defaultGardenView) => set({ defaultGardenView }),
      setNotificationPreference: (key, value) =>
        set((state) => ({
          notifications: { ...state.notifications, [key]: value },
        })),
      markNotificationRead: (userId, id) =>
        set((state) => {
          const current = state.notificationInbox[userId] ?? emptyInbox;
          if (current.readIds.includes(id)) return state;
          return {
            notificationInbox: {
              ...state.notificationInbox,
              [userId]: { ...current, readIds: [...current.readIds, id] },
            },
          };
        }),
      markAllNotificationsRead: (userId, ids) =>
        set((state) => {
          const current = state.notificationInbox[userId] ?? emptyInbox;
          return {
            notificationInbox: {
              ...state.notificationInbox,
              [userId]: { ...current, readIds: uniqueIds([...current.readIds, ...ids]) },
            },
          };
        }),
      dismissNotification: (userId, id) =>
        set((state) => {
          const current = state.notificationInbox[userId] ?? emptyInbox;
          if (current.dismissedIds.includes(id)) return state;
          return {
            notificationInbox: {
              ...state.notificationInbox,
              [userId]: { ...current, dismissedIds: [...current.dismissedIds, id] },
            },
          };
        }),
    }),
    {
      name: "growmate-preferences",
      storage,
      skipHydration: true,
      partialize: ({ themePreference, defaultGardenView, notifications, notificationInbox }) => ({
        themePreference,
        defaultGardenView,
        notifications,
        notificationInbox,
      }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<PersistedPreferences> | undefined;
        const themePreference =
          saved?.themePreference === "light" || saved?.themePreference === "dark" || saved?.themePreference === "system"
            ? saved.themePreference
            : current.themePreference;
        const defaultGardenView =
          saved?.defaultGardenView === "grid" || saved?.defaultGardenView === "list"
            ? saved.defaultGardenView
            : current.defaultGardenView;
        const notifications: NotificationPreferences = {
          wateringReminders:
            typeof saved?.notifications?.wateringReminders === "boolean"
              ? saved.notifications.wateringReminders
              : current.notifications.wateringReminders,
          plantCareReminders:
            typeof saved?.notifications?.plantCareReminders === "boolean"
              ? saved.notifications.plantCareReminders
              : current.notifications.plantCareReminders,
          generalNotifications:
            typeof saved?.notifications?.generalNotifications === "boolean"
              ? saved.notifications.generalNotifications
              : current.notifications.generalNotifications,
        };
        const notificationInbox = normalizeInbox(saved?.notificationInbox);

        return { ...current, themePreference, defaultGardenView, notifications, notificationInbox };
      },
    },
  ),
);

let hydration: Promise<void> | undefined;

export function hydratePreferences() {
  hydration ??= Promise.resolve(usePreferences.persist.rehydrate());
  return hydration;
}
