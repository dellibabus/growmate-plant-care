import { useEffect, useState } from "react";
import { Image, StyleSheet, View, useWindowDimensions, type ImageSourcePropType } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { AppHeading, AppScreen, AppText } from "@/components";
import { APP_NAME, APP_PRODUCT, APP_TAGLINE } from "@/constants/app";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const lightEmblem: ImageSourcePropType = require("../../../assets/branding/growmate-emblem.png");
const darkEmblem: ImageSourcePropType = require("../../../assets/branding/growmate-icon-adaptive.png");
const trackWidth = spacing[64];
const startingFraction = spacing[8] / trackWidth;
const entrance = { duration: 540, easing: Easing.out(Easing.cubic) };

export const SPLASH_DEMO_MS = 1500;

type SplashScreenProps = {
  ready: boolean;
  finished: boolean;
  onReady: () => void;
};

export function SplashScreen({ ready, finished, onReady }: SplashScreenProps) {
  const { scheme, colors } = useResolvedTheme();
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const [laidOut, setLaidOut] = useState(false);
  const [emblemSettled, setEmblemSettled] = useState(false);
  const logoProgress = useSharedValue(0);
  const textProgress = useSharedValue(0);
  const loadProgress = useSharedValue(startingFraction);
  const compact = height < 560;
  const emblemSize = Math.round(Math.max(spacing[64], Math.min(168, width * 0.4, height * 0.22)));

  useEffect(() => {
    if (!ready && laidOut && emblemSettled) onReady();
  }, [ready, laidOut, emblemSettled, onReady]);

  useEffect(() => {
    if (!ready || reduceMotion) return;

    logoProgress.set(withTiming(1, entrance));
    textProgress.set(withDelay(90, withTiming(1, entrance)));
    loadProgress.set(withTiming(1, { duration: SPLASH_DEMO_MS, easing: Easing.out(Easing.quad) }));

    return () => {
      cancelAnimation(logoProgress);
      cancelAnimation(textProgress);
      cancelAnimation(loadProgress);
    };
  }, [ready, reduceMotion, logoProgress, textProgress, loadProgress]);

  const logoEntrance = useAnimatedStyle(() => ({
    opacity: logoProgress.get(),
    transform: [{ scale: 0.93 + 0.07 * logoProgress.get() }],
  }));
  const textEntrance = useAnimatedStyle(() => ({
    opacity: textProgress.get(),
    transform: [{ translateY: spacing[8] * (1 - textProgress.get()) }],
  }));
  const fillProgress = useAnimatedStyle(() => ({
    transform: [{ translateX: (loadProgress.get() - 1) * trackWidth }],
  }));

  return (
    <AppScreen scrollable scrollProps={{ showsVerticalScrollIndicator: false }} contentStyle={styles.screen}>
      <View onLayout={() => setLaidOut(true)} style={[styles.brand, compact && styles.compactBrand]}>
        <Animated.View style={[styles.emblemFrame, { width: emblemSize, height: emblemSize }, !reduceMotion && logoEntrance]}>
          <Image
            source={scheme === "dark" ? darkEmblem : lightEmblem}
            style={[styles.emblem, scheme === "dark" && styles.paddedEmblem]}
            resizeMode="contain"
            fadeDuration={0}
            onLoadEnd={() => setEmblemSettled(true)}
            aria-hidden
          />
        </Animated.View>

        <Animated.View style={[styles.copy, !reduceMotion && textEntrance]}>
          <AppHeading variant={compact ? "heading1" : "display"} color={scheme === "dark" ? "textPrimary" : "primary"} align="center">
            {APP_NAME}
          </AppHeading>
          <AppText variant="label" color="textSecondary" align="center">{APP_PRODUCT}</AppText>

          <View aria-hidden style={styles.botanicalDetail}>
            <View style={[styles.detailLine, { backgroundColor: colors.primaryLight }]} />
            <View style={[styles.leaf, styles.leftLeaf, { backgroundColor: colors.primaryLight }]} />
            <View style={[styles.leaf, styles.rightLeaf, { backgroundColor: colors.primaryLight }]} />
            <View style={[styles.detailLine, { backgroundColor: colors.primaryLight }]} />
          </View>

          <AppText variant="bodySmall" color="textSecondary" align="center">{APP_TAGLINE}</AppText>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <View
          accessible={!finished}
          accessibilityRole={finished ? undefined : "progressbar"}
          accessibilityLabel={finished ? undefined : `Starting ${APP_NAME}`}
          aria-hidden={finished}
          style={[styles.track, { backgroundColor: colors.border }]}
        >
          <Animated.View style={[
            styles.fill,
            { backgroundColor: colors.primary },
            finished ? styles.completed : reduceMotion ? styles.stillFill : fillProgress,
          ]} />
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screen: { alignItems: "center", paddingTop: spacing[12], paddingBottom: spacing[24] },
  brand: { flexGrow: 1, width: "100%", justifyContent: "center", alignItems: "center", paddingVertical: spacing[24], gap: spacing[16] },
  compactBrand: { paddingVertical: spacing[12], gap: spacing[8] },
  emblemFrame: { overflow: "hidden" },
  emblem: { width: "100%", height: "100%" },
  // The approved adaptive artwork has transparent launcher-safe padding.
  paddedEmblem: { transform: [{ scale: 1.8 }] },
  copy: { maxWidth: spacing[64] * 5, alignItems: "center", gap: spacing[4] },
  botanicalDetail: { flexDirection: "row", alignItems: "center", gap: spacing[4], marginVertical: spacing[8] },
  detailLine: { width: spacing[16], height: StyleSheet.hairlineWidth },
  leaf: { width: spacing[4], height: spacing[8], borderTopLeftRadius: radii.pill, borderBottomRightRadius: radii.pill },
  leftLeaf: { transform: [{ rotate: "-38deg" }] },
  rightLeaf: { transform: [{ rotate: "46deg" }] },
  footer: { alignItems: "center", paddingVertical: spacing[12] },
  track: { width: trackWidth, height: spacing[4], borderRadius: radii.pill, overflow: "hidden" },
  fill: { width: "100%", height: "100%", borderRadius: radii.pill },
  stillFill: { transform: [{ translateX: spacing[8] - trackWidth }] },
  completed: { opacity: 0.56 },
});
