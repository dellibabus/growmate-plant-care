import { View, type ViewProps } from "react-native";
import type { SpacingSize } from "@/components/types";
import type { GrowMateTheme } from "@/theme/theme";
import { useResolvedTheme } from "@/theme/theme-provider";

export type AppCardProps = ViewProps & {
  padding?: SpacingSize;
  gap?: SpacingSize;
  radius?: keyof GrowMateTheme["radii"];
  border?: "none" | "subtle" | "strong";
  elevation?: keyof GrowMateTheme["shadows"];
};

export function AppCard({ padding = 16, gap = 12, radius = "card", border = "subtle", elevation = "none", style, ...props }: AppCardProps) {
  const { colors, radii, shadows } = useResolvedTheme();
  return (
    <View
      {...props}
      style={[
        {
          padding, gap, borderRadius: radii[radius], backgroundColor: colors.surface,
          borderWidth: border === "none" ? 0 : 1,
          borderColor: border === "strong" ? colors.borderStrong : colors.border,
        },
        shadows[elevation],
        style,
      ]}
    />
  );
}
