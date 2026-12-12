import { StyleSheet, View, type ViewProps } from "react-native";
import type { SpacingSize } from "@/components/types";
import { useResolvedTheme } from "@/theme/theme-provider";

export type AppDividerProps = Omit<ViewProps, "children"> & {
  orientation?: "horizontal" | "vertical";
  inset?: SpacingSize;
  spacing?: SpacingSize;
  variant?: "subtle" | "strong";
};

export function AppDivider({ orientation = "horizontal", inset = 0, spacing = 0, variant = "subtle", style, ...props }: AppDividerProps) {
  const { colors } = useResolvedTheme();
  const thickness = variant === "strong" ? 1 : StyleSheet.hairlineWidth;
  const dimensions = orientation === "horizontal"
    ? { height: thickness, marginHorizontal: inset, marginVertical: spacing }
    : { width: thickness, marginVertical: inset, marginHorizontal: spacing };

  return <View aria-hidden {...props} style={[
    { alignSelf: "stretch", backgroundColor: variant === "strong" ? colors.borderStrong : colors.border },
    dimensions, style,
  ]} />;
}
