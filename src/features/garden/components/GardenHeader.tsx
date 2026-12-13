import Plus from "lucide-react-native/icons/plus";
import { Image, StyleSheet, View, type ImageSourcePropType } from "react-native";

import { AppBadge, AppButton, AppHeading, AppText } from "@/components";
import { APP_NAME } from "@/constants/app";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const lightEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-emblem.png");
const darkEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-icon-adaptive.png");
const wordmark: ImageSourcePropType = require("../../../../assets/branding/growmate-wordmark.png");

export function GardenHeader({ total, onAdd }: { total: number; onAdd: () => void }) {
  const { colors, scheme } = useResolvedTheme();

  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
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
        <AppButton useNativePressableStyle label="Add Plant" leadingIcon={Plus} variant="outline" size="small" onPress={onAdd} />
      </View>
      <View style={styles.copy}>
        <View style={styles.titleRow}>
          <AppHeading variant="heading1" style={styles.title}>My Garden</AppHeading>
          <AppBadge label={`${total} ${total === 1 ? "plant" : "plants"}`} status="info" style={styles.count} />
        </View>
        <AppText variant="bodySmall" color="textSecondary">Your personal plant collection.</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing[8] },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing[8] },
  brand: { flexDirection: "row", alignItems: "center", gap: spacing[4], flexShrink: 1 },
  emblemFrame: { width: spacing[24], height: spacing[24], overflow: "hidden", alignItems: "center", justifyContent: "center" },
  emblem: { width: "100%", height: "100%" },
  darkEmblem: { transform: [{ scale: 1.8 }] },
  wordmark: { width: 88, height: 18, flexShrink: 1 },
  copy: { gap: spacing[4] },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing[12], flexWrap: "wrap" },
  title: { letterSpacing: -0.9, flexShrink: 1 },
  count: { alignSelf: "center" },
});
