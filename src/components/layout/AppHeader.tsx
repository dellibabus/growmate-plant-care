import type { ReactNode } from "react";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import ArrowRight from "lucide-react-native/icons/arrow-right";
import { I18nManager, StyleSheet, View, type ViewProps } from "react-native";
import { AppHeading } from "@/components/ui/AppHeading";
import { AppIconButton } from "@/components/ui/AppIconButton";
import { AppText } from "@/components/ui/AppText";
import { layout, spacing } from "@/theme/spacing";

export type AppHeaderProps = Omit<ViewProps, "children"> & {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  rightActions?: ReactNode;
};

export function AppHeader({ title, subtitle, onBack, backLabel = "Go back", rightActions, style, ...props }: AppHeaderProps) {
  return (
    <View {...props} style={[styles.header, style]}>
      {onBack && (
        <AppIconButton icon={I18nManager.isRTL ? ArrowRight : ArrowLeft} accessibilityLabel={backLabel}
          onPress={onBack} style={styles.back} />
      )}
      <View style={styles.text}>
        <AppHeading variant="heading3">{title}</AppHeading>
        {subtitle && <AppText variant="bodySmall" color="textSecondary">{subtitle}</AppText>}
      </View>
      {rightActions && <View style={styles.actions}>{rightActions}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: spacing[8], paddingHorizontal: layout.screenPaddingHorizontal, paddingVertical: spacing[8] },
  back: { alignSelf: "center" },
  text: { flex: 1, minWidth: 0, gap: spacing[4] },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: spacing[4], maxWidth: "45%" },
});
