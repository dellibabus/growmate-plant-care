const lightBase = {
  primary: "#245C43",
  primaryLight: "#A8C5A0",
  accent: "#E7B96A",
  background: "#F7F8F1",
  surface: "#FFFFFF",
  textPrimary: "#1E3025",
  textSecondary: "#64746A",
  border: "#E3E9DF",
  success: "#39865A",
  warning: "#D99B36",
  error: "#D95C54",
} as const;

const darkBase = {
  primary: "#A8C5A0",
  primaryLight: "#789B78",
  accent: "#E7B96A",
  background: "#111B16",
  surface: "#1B2921",
  textPrimary: "#F1F5ED",
  textSecondary: "#A7B5AA",
  border: "#304237",
  success: "#80C99A",
  warning: "#E7B96A",
  error: "#F08078",
} as const;

const light = {
  ...lightBase,
  onPrimary: lightBase.surface,
  onAccent: lightBase.textPrimary,
  borderStrong: "#738477",
  successText: "#286942",
  warningText: "#85580D",
  errorText: "#A8322C",
} as const;

export type ThemeColors = Readonly<Record<keyof typeof light, `#${string}`>>;

export const palettes = {
  light,
  dark: {
    ...darkBase,
    onPrimary: lightBase.textPrimary,
    onAccent: lightBase.textPrimary,
    borderStrong: "#789B78",
    successText: darkBase.success,
    warningText: darkBase.warning,
    errorText: darkBase.error,
  },
} as const satisfies Record<"light" | "dark", ThemeColors>;
