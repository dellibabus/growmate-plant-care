import { Image, StyleSheet, View, type ImageSourcePropType } from "react-native";

import { AppHeading, AppText } from "@/components";
import { APP_NAME } from "@/constants/app";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const lightEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-emblem.png");
const darkEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-icon-adaptive.png");
const wordmark: ImageSourcePropType = require("../../../../assets/branding/growmate-wordmark.png");

export function GardenHeader() {
  const { colors, scheme } = useResolvedTheme();

  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <View style={styles.emblemFrame}>
          <Image
            source={scheme === "dark" ? darkEmblem : lightEmblem}
            style={[styles.emblem, scheme === "dark" && styles.darkEmblem]}
            resizeMode="contain"
            aria-hidden
          />
        </View>
        <Image
          source={wordmark}
          style={[styles.wordmark, scheme === "dark" && { tintColor: colors.primary }]}
          resizeMode="contain"
          accessibilityLabel={APP_NAME}
        />
      </View>
      <View style={styles.copy}>
        <AppHeading variant="heading1" style={styles.title}>My Garden</AppHeading>
        <AppText variant="bodySmall" color="textSecondary">Your personal plant collection.</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing[8] },
  brand: { flexDirection: "row", alignItems: "center", gap: spacing[4] },
  emblemFrame: { width: spacing[24], height: spacing[24], overflow: "hidden", alignItems: "center", justifyContent: "center" },
  emblem: { width: "100%", height: "100%" },
  darkEmblem: { transform: [{ scale: 1.8 }] },
  wordmark: { width: 88, height: 18, flexShrink: 1 },
  copy: { gap: spacing[4] },
  title: { letterSpacing: -0.9 },
});
