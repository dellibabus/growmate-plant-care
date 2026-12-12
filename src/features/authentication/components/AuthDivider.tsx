import { StyleSheet, View } from "react-native";

import { AppDivider, AppText } from "@/components";
import { spacing } from "@/theme/spacing";

type AuthDividerProps = {
  label: string;
};

export function AuthDivider({ label }: AuthDividerProps) {
  return (
    <View style={styles.row}>
      <AppDivider style={styles.line} />
      <AppText variant="caption" weight={600} color="textSecondary" style={styles.label}>
        {label}
      </AppText>
      <AppDivider style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[12],
    width: "100%",
  },
  line: {
    flex: 1,
  },
  label: {
    letterSpacing: 0.6,
  },
});
