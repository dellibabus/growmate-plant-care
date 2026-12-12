export const palettes = {
  light: {
    forest: "#245C43",
    sage: "#A8C5A0",
    background: "#F7F8F1",
    surface: "#FFFFFF",
    ink: "#1E3025",
    accent: "#E7B96A",
  },
  dark: {
    forest: "#A8C5A0",
    sage: "#789B78",
    background: "#111B16",
    surface: "#1B2921",
    ink: "#F1F5ED",
    accent: "#E7B96A",
  },
} as const;

export type ColorScheme = keyof typeof palettes;
export type ThemePreference = ColorScheme | "system";

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radii = { sm: 8, md: 12, lg: 20, full: 9999 } as const;

export const typography = {
  fontFamily: {
    regular: "Inter_400Regular",
    semibold: "Inter_600SemiBold",
  },
  fontSize: { body: 16, title: 28 },
} as const;
