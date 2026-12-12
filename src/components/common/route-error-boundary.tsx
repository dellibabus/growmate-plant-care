import type { ErrorBoundaryProps } from "expo-router";
import { Button, StyleSheet, Text, View } from "react-native";

import { ScreenFrame } from "@/components/layout/screen-frame";
import { useResolvedTheme } from "@/theme/theme-provider";
import { spacing, typography } from "@/theme/tokens";

export function RouteErrorBoundary({ retry }: ErrorBoundaryProps) {
  const { colors } = useResolvedTheme();

  return (
    <ScreenFrame>
      <View style={styles.content}>
        <Text accessibilityRole="alert" style={[styles.message, { color: colors.ink }]}>
          GrowMate couldn’t load this page.
        </Text>
        <Button title="Try again" color={colors.forest} onPress={() => void retry()} />
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing.lg,
  },
  message: { fontSize: typography.fontSize.body },
});
