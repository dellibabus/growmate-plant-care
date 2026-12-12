import { palettes, type ThemeColors } from "@/theme/colors";
import { radii } from "@/theme/radius";
import { shadows, type ThemeShadows } from "@/theme/shadows";
import { layout, spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export type ColorScheme = keyof typeof palettes;
export type ThemePreference = ColorScheme | "system";

const foundations = { layout, radii, spacing, typography } as const;

export type GrowMateTheme = typeof foundations & {
  readonly scheme: ColorScheme;
  readonly colors: ThemeColors;
  readonly shadows: ThemeShadows;
};

export const themes: Readonly<Record<ColorScheme, GrowMateTheme>> = {
  light: { ...foundations, scheme: "light", colors: palettes.light, shadows: shadows.light },
  dark: { ...foundations, scheme: "dark", colors: palettes.dark, shadows: shadows.dark },
};
