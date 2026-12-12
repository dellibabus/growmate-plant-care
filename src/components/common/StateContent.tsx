import { StyleSheet, View, type ViewProps } from "react-native";
import type { AppIcon, TextColor } from "@/components/types";
import { AppButton, type AppButtonProps } from "@/components/ui/AppButton";
import { AppHeading } from "@/components/ui/AppHeading";
import { AppText } from "@/components/ui/AppText";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export type StateContentProps = Omit<ViewProps, "children"> & {
  title?: string;
  message: string;
  icon?: AppIcon;
  action?: AppButtonProps;
};

export function StateContent({ title, message, icon: Icon, action, tone = "primary", alert = false, style, ...props }:
StateContentProps & { tone?: TextColor; alert?: boolean }) {
  const { colors } = useResolvedTheme();

  return (
    <View {...props} style={[styles.content, style]}>
      {Icon && <Icon size={spacing[40]} color={colors[tone]} aria-hidden />}
      {title && <AppHeading variant="heading3" align="center">{title}</AppHeading>}
      <AppText align="center" color="textSecondary" accessibilityRole={alert ? "alert" : undefined}>
        {message}
      </AppText>
      {action && <AppButton {...action} style={[!action.fullWidth && styles.action, action.style]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: "center", justifyContent: "center", gap: spacing[12] },
  action: { alignSelf: "center" },
});
