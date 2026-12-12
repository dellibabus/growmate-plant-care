import { Image, StyleSheet, View, type ImageSourcePropType } from "react-native";

import { AppHeading, AppText } from "@/components";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const lightEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-emblem.png");
const darkEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-icon-adaptive.png");

type AuthBrandHeaderProps = {
  title: string;
  subtitle: string;
  showLogo?: boolean;
};

export function AuthBrandHeader({ title, subtitle, showLogo = true }: AuthBrandHeaderProps) {
  const { scheme } = useResolvedTheme();

  return (
    <View style={styles.container}>
      {showLogo && (
        <View style={styles.logoFrame}>
          <Image
            source={scheme === "dark" ? darkEmblem : lightEmblem}
            style={[styles.logo, scheme === "dark" && styles.paddedLogo]}
            resizeMode="contain"
            aria-hidden
          />
        </View>
      )}
      <View style={styles.copy}>
        <AppHeading variant="heading1" color="textPrimary" align="center">
          {title}
        </AppHeading>
        <AppText variant="bodyMedium" color="textSecondary" align="center" style={styles.subtitle}>
          {subtitle}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: spacing[16],
  },
  logoFrame: {
    width: 72,
    height: 72,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  paddedLogo: {
    transform: [{ scale: 1.8 }],
  },
  copy: {
    alignItems: "center",
    gap: spacing[8],
  },
  subtitle: {
    maxWidth: 340,
  },
});
