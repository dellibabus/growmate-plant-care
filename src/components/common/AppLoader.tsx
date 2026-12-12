import { ActivityIndicator, StyleSheet, View, type ViewProps } from "react-native";
import type { FeedbackStatus } from "@/components/types";
import { AppText } from "@/components/ui/AppText";
import { feedbackTextColors } from "@/components/ui/internal/tokens";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export type AppLoaderProps = Omit<ViewProps, "children"> & {
  status?: FeedbackStatus;
  size?: "small" | "large";
  label?: string;
  showLabel?: boolean;
};

export function AppLoader({ status = "info", size = "small", label = "Loading", showLabel = false, style, ...props }: AppLoaderProps) {
  const { colors } = useResolvedTheme();
  const tone = feedbackTextColors[status];

  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} {...props} aria-busy
      accessibilityState={{ ...props.accessibilityState, busy: true }} style={[styles.loader, style]}>
      <ActivityIndicator size={size} color={colors[tone]} aria-hidden />
      {showLabel && <AppText variant="bodySmall" color={tone} aria-hidden>{label}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({ loader: { alignItems: "center", justifyContent: "center", gap: spacing[8] } });
