import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";

export const interFamilies = {
  400: "Inter_400Regular",
  500: "Inter_500Medium",
  600: "Inter_600SemiBold",
  700: "Inter_700Bold",
} as const;

export const interFonts = {
  [interFamilies[400]]: Inter_400Regular,
  [interFamilies[500]]: Inter_500Medium,
  [interFamilies[600]]: Inter_600SemiBold,
  [interFamilies[700]]: Inter_700Bold,
};

function textStyle(weight: keyof typeof interFamilies, fontSize: number, lineHeight: number) {
  return { fontFamily: interFamilies[weight], fontSize, lineHeight } as const;
}

export const typography = {
  display: textStyle(700, 40, 48),
  heading1: textStyle(700, 32, 40),
  heading2: textStyle(600, 28, 36),
  heading3: textStyle(600, 24, 32),
  bodyLarge: textStyle(400, 18, 28),
  bodyMedium: textStyle(400, 16, 24),
  bodySmall: textStyle(400, 14, 20),
  label: textStyle(500, 14, 20),
  caption: textStyle(400, 12, 16),
  button: textStyle(600, 16, 24),
} as const;
