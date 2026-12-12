import { StyleSheet, Text, View } from "react-native";

import { ScreenFrame } from "@/components/layout/screen-frame";
import { APP_NAME, APP_TAGLINE } from "@/constants/app";
import { spacing, typography } from "@/theme/tokens";

export default function IndexRoute() {
  return (
    <ScreenFrame>
      <View className="flex-1 items-center justify-center" style={styles.content}>
        <Text accessibilityRole="header" className="text-center text-forest" style={styles.title}>
          {APP_NAME}
        </Text>
        <Text className="text-center text-ink" style={styles.body}>
          {APP_TAGLINE}
        </Text>
        <Text className="text-center text-ink" style={styles.body}>
          Project setup completed
        </Text>
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm, padding: spacing.lg },
  title: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: typography.fontSize.title,
  },
  body: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.body,
  },
});
