import { Text, type TextProps, type TextStyle } from "react-native";
import type { TextColor, TextVariant, TextWeight } from "@/components/types";
import { useResolvedTheme } from "@/theme/theme-provider";
import { interFamilies } from "@/theme/typography";

export type AppTextProps = TextProps & {
  variant?: TextVariant;
  color?: TextColor;
  weight?: TextWeight;
  align?: TextStyle["textAlign"];
};

export function AppText({ variant = "bodyMedium", color = "textPrimary", weight, align, style, ...props }: AppTextProps) {
  const { colors, typography } = useResolvedTheme();

  return (
    <Text
      {...props}
      style={[
        typography[variant],
        { color: colors[color], textAlign: align },
        weight && { fontFamily: interFamilies[weight] },
        style,
      ]}
    />
  );
}
