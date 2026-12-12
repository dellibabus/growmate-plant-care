import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from "expo-router/react-navigation";
import { vars } from "nativewind";
import { type PropsWithChildren, useSyncExternalStore } from "react";
import { Appearance, Platform, View } from "react-native";

import { usePreferences } from "@/store/preferences";
import { palettes } from "@/theme/tokens";

const darkModeQuery = "(prefers-color-scheme: dark)";

function subscribeToAppearance(onChange: () => void) {
  if (Platform.OS === "web" && typeof globalThis.matchMedia === "function") {
    const media = globalThis.matchMedia(darkModeQuery);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }

  const subscription = Appearance.addChangeListener(onChange);
  return () => subscription.remove();
}

function getSystemScheme() {
  if (Platform.OS === "web" && typeof globalThis.matchMedia === "function") {
    return globalThis.matchMedia(darkModeQuery).matches ? "dark" : "light";
  }

  return Appearance.getColorScheme() === "dark" ? "dark" : "light";
}

function getServerScheme() {
  return "light" as const;
}

export function useResolvedTheme() {
  const systemScheme = useSyncExternalStore(subscribeToAppearance, getSystemScheme, getServerScheme);
  const preference = usePreferences((state) => state.themePreference);
  const scheme = preference === "system" ? systemScheme : preference;

  return { scheme, colors: palettes[scheme] };
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const { scheme, colors } = useResolvedTheme();
  const baseTheme = scheme === "dark" ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.forest,
      background: colors.background,
      card: colors.surface,
      text: colors.ink,
      border: colors.sage,
      notification: colors.accent,
    },
  };
  const colorVariables = vars({
    "--color-forest": colors.forest,
    "--color-sage": colors.sage,
    "--color-background": colors.background,
    "--color-surface": colors.surface,
    "--color-ink": colors.ink,
    "--color-accent": colors.accent,
  });

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <View style={[colorVariables, { flex: 1, backgroundColor: colors.background }]}>
        {children}
      </View>
    </NavigationThemeProvider>
  );
}
