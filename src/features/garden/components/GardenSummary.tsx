import CircleAlert from "lucide-react-native/icons/circle-alert";
import Leaf from "lucide-react-native/icons/leaf";
import Sprout from "lucide-react-native/icons/sprout";
import { StyleSheet, View } from "react-native";

import { AppCard, AppText } from "@/components";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export function GardenSummary({ total, healthy }: { total: number; healthy: number }) {
  const { colors } = useResolvedTheme();
  const stats = [
    { label: "Total plants", value: total, Icon: Sprout, color: colors.primary },
    { label: "Healthy", value: healthy, Icon: Leaf, color: colors.successText },
    { label: "Needs attention", value: total - healthy, Icon: CircleAlert, color: colors.warningText },
  ];

  return (
    <AppCard padding={12} gap={0} radius="large" style={styles.summary}>
      {stats.map(({ label, value, Icon, color }, index) => (
        <View
          key={label}
          style={[styles.stat, index > 0 && { borderStartWidth: 1, borderColor: colors.border }]}
          accessible
          accessibilityLabel={`${label}, ${value}`}
        >
          <View style={styles.value}>
            <Icon size={16} color={color} aria-hidden />
            <AppText variant="bodyLarge" weight={700} style={{ color }}>{value}</AppText>
          </View>
          <AppText variant="caption" align="center" color="textSecondary">{label}</AppText>
        </View>
      ))}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: "row" },
  stat: { flex: 1, minWidth: 0, paddingHorizontal: spacing[4], alignItems: "center" },
  value: { flexDirection: "row", alignItems: "center", gap: spacing[4] },
});
