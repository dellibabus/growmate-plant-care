import { StyleSheet, View, type ViewProps } from "react-native";
import type { AppIcon, FeedbackStatus } from "@/components/types";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";
import { AppText } from "./AppText";
import { feedbackTextColors } from "./internal/tokens";

export type AppBadgeProps = Omit<ViewProps, "children"> & {
  label: string;
  status?: FeedbackStatus;
  icon?: AppIcon;
};

export function AppBadge({ label, status = "neutral", icon: Icon, style, ...props }: AppBadgeProps) {
  const { colors } = useResolvedTheme();
  const tone = feedbackTextColors[status];

  return (
    <View {...props} style={[styles.badge, { backgroundColor: colors.surface, borderColor: colors[tone] }, style]}>
      {Icon && <Icon size={spacing[12]} color={colors[tone]} aria-hidden />}
      <AppText variant="caption" weight={600} color={tone} style={styles.label}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start", maxWidth: "100%", flexDirection: "row", alignItems: "center",
    gap: spacing[4], paddingHorizontal: spacing[8], paddingVertical: spacing[4],
    borderWidth: 1, borderRadius: radii.pill,
  },
  label: { flexShrink: 1 },
});
