import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from "expo-router/react-navigation";
import { StatusBar } from "expo-status-bar";
import { vars } from "nativewind";
import { type PropsWithChildren, useSyncExternalStore } from "react";
import { Appearance, Platform, View, type StyleProp, type ViewStyle } from "react-native";

import { usePreferences } from "@/store/preferences";
import type { ThemeColors } from "@/theme/colors";
import { themes } from "@/theme/theme";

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

  return themes[scheme];
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const { scheme, colors } = useResolvedTheme();
  const baseTheme = scheme === "dark" ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.border,
      notification: colors.accent,
    },
  };

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <ThemeScope colors={colors} style={{ flex: 1, backgroundColor: colors.background }}>
        <StatusBar style={scheme === "dark" ? "light" : "dark"} />
        {children}
      </ThemeScope>
    </NavigationThemeProvider>
  );
}

// NativeWind's web variables need a local root when content is rendered in a portal.
export function ThemeScope({ colors, children, style }: PropsWithChildren<{ colors: ThemeColors; style?: StyleProp<ViewStyle> }>) {
  const colorVariables = vars({
    "--color-primary": colors.primary,
    "--color-primary-light": colors.primaryLight,
    "--color-background": colors.background,
    "--color-surface": colors.surface,
    "--color-foreground": colors.textPrimary,
    "--color-foreground-muted": colors.textSecondary,
    "--color-accent": colors.accent,
    "--color-border": colors.border,
    "--color-border-strong": colors.borderStrong,
    "--color-success": colors.success,
    "--color-success-text": colors.successText,
    "--color-warning": colors.warning,
    "--color-warning-text": colors.warningText,
    "--color-error": colors.error,
    "--color-error-text": colors.errorText,
    "--color-on-primary": colors.onPrimary,
    "--color-on-accent": colors.onAccent,
  });

  return <View style={[colorVariables, style]}>{children}</View>;
}
