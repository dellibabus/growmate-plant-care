import { CalendarCheck, Droplets, Flower2, Leaf, Sparkles, Sprout, Sun, Trees } from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, Path } from "react-native-svg";

import { AppText } from "@/components";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";
import type { OnboardingVisualKey } from "./onboarding-data";

type OnboardingIllustrationProps = {
  visualKey: OnboardingVisualKey;
  size: number;
  active: boolean;
  reduceMotion: boolean;
};

export function OnboardingIllustration({
  visualKey,
  size,
  active,
  reduceMotion,
}: OnboardingIllustrationProps) {
  const { scheme, colors, shadows } = useResolvedTheme();
  const floatProgress = useSharedValue(0);

  useEffect(() => {
    if (!active || reduceMotion) {
      cancelAnimation(floatProgress);
      floatProgress.set(0);
      return;
    }

    floatProgress.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        true,
      ),
    );

    return () => {
      cancelAnimation(floatProgress);
    };
  }, [active, reduceMotion, floatProgress]);

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: reduceMotion ? 0 : -6 * floatProgress.get() }],
  }));

  const scale = size / 240;
  const ringOpacity = scheme === "dark" ? 0.16 : 0.28;
  const softFill = scheme === "dark" ? "rgba(168, 197, 160, 0.12)" : "rgba(168, 197, 160, 0.24)";
  const accentGlow = scheme === "dark" ? "rgba(231, 185, 106, 0.16)" : "rgba(231, 185, 106, 0.26)";

  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.stage, { width: size, height: size }]}
    >
      {/* Outer organic aura */}
      <View
        style={[
          styles.outerAura,
          {
            width: size * 0.94,
            height: size * 0.94,
            borderRadius: radii.pill,
            backgroundColor: softFill,
            borderColor: colors.primaryLight,
            opacity: ringOpacity + 0.55,
          },
        ]}
      />

      {/* Inner botanical arch */}
      <View
        style={[
          styles.innerCircle,
          {
            width: size * 0.74,
            height: size * 0.74,
            borderRadius: radii.pill,
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          shadows.raised,
        ]}
      >
        {visualKey === "welcome" && (
          <View style={styles.sceneCenter}>
            <Svg width={Math.round(132 * scale)} height={Math.round(132 * scale)} viewBox="0 0 132 132">
              <Circle cx="66" cy="58" r="44" fill={accentGlow} />
              {/* Stem */}
              <Path
                d="M66 90 C66 68, 66 52, 66 36"
                stroke={colors.primary}
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
              {/* Left leaf */}
              <Path
                d="M66 68 C45 66, 36 52, 40 38 C54 40, 64 52, 66 68 Z"
                fill={colors.primaryLight}
              />
              {/* Right leaf */}
              <Path
                d="M66 56 C86 54, 96 40, 92 26 C78 28, 68 40, 66 56 Z"
                fill={colors.primary}
              />
              {/* Pot rim */}
              <Path
                d="M42 88 L90 88 L85 114 C84 118, 80 120, 76 120 L56 120 C52 120, 48 118, 47 114 Z"
                fill={colors.accent}
              />
              <Ellipse cx="66" cy="88" rx="25" ry="5" fill={colors.primary} opacity={0.22} />
            </Svg>
          </View>
        )}

        {visualKey === "understand" && (
          <View style={styles.sceneCenter}>
            <Svg width={Math.round(132 * scale)} height={Math.round(132 * scale)} viewBox="0 0 132 132">
              <Circle cx="66" cy="64" r="46" fill={softFill} />
              {/* Center tall leaf */}
              <Path
                d="M66 96 C66 70, 66 44, 66 28"
                stroke={colors.primary}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M66 30 C52 46, 54 70, 66 78 C78 70, 80 46, 66 30 Z"
                fill={colors.primary}
              />
              {/* Side leaves */}
              <Path
                d="M64 82 C44 78, 34 64, 38 50 C52 52, 62 64, 64 82 Z"
                fill={colors.primaryLight}
              />
              <Path
                d="M68 82 C88 78, 98 64, 94 50 C80 52, 70 64, 68 82 Z"
                fill={colors.primaryLight}
              />
              {/* Planter */}
              <Path
                d="M44 92 L88 92 L83 114 C82 117, 79 119, 75 119 L57 119 C53 119, 50 117, 49 114 Z"
                fill={colors.borderStrong}
              />
            </Svg>
          </View>
        )}

        {visualKey === "grow" && (
          <View style={styles.sceneCenter}>
            <Svg width={Math.round(132 * scale)} height={Math.round(132 * scale)} viewBox="0 0 132 132">
              <Circle cx="66" cy="64" r="46" fill={accentGlow} />
              {/* Garden hill */}
              <Path
                d="M24 102 C40 86, 92 86, 108 102 L108 112 C90 120, 42 120, 24 112 Z"
                fill={colors.primaryLight}
              />
              {/* Left sprout */}
              <Path d="M44 96 L44 74" stroke={colors.primary} strokeWidth="3.5" strokeLinecap="round" />
              <Path d="M44 78 C34 76, 30 68, 34 60 C42 62, 44 70, 44 78 Z" fill={colors.primary} />
              {/* Center thriving plant */}
              <Path d="M66 94 L66 42" stroke={colors.primary} strokeWidth="4.5" strokeLinecap="round" />
              <Path d="M66 64 C48 60, 42 46, 48 34 C60 36, 66 48, 66 64 Z" fill={colors.primary} />
              <Path d="M66 56 C84 52, 90 38, 84 26 C72 28, 66 40, 66 56 Z" fill={colors.success} />
              {/* Right blossom */}
              <Path d="M88 96 L88 70" stroke={colors.primary} strokeWidth="3.5" strokeLinecap="round" />
              <Circle cx="88" cy="64" r="8" fill={colors.accent} />
            </Svg>
          </View>
        )}
      </View>

      {/* Floating botanical pills */}
      <Animated.View style={[styles.floatingTopRight, floatingStyle]}>
        <View
          style={[
            styles.pillBadge,
            { backgroundColor: colors.surface, borderColor: colors.border },
            shadows.subtle,
          ]}
        >
          {visualKey === "welcome" && <Sprout size={Math.round(16 * scale)} color={colors.primary} />}
          {visualKey === "understand" && <Sun size={Math.round(16 * scale)} color={colors.warning} />}
          {visualKey === "grow" && <CalendarCheck size={Math.round(16 * scale)} color={colors.success} />}
          {size >= 180 && (
            <AppText variant="caption" weight={600} color="textPrimary">
              {visualKey === "welcome" ? "Healthy" : visualKey === "understand" ? "Sunlight" : "On Track"}
            </AppText>
          )}
        </View>
      </Animated.View>

      <Animated.View style={[styles.floatingBottomLeft, floatingStyle]}>
        <View
          style={[
            styles.pillBadge,
            { backgroundColor: colors.surface, borderColor: colors.border },
            shadows.subtle,
          ]}
        >
          {visualKey === "welcome" && <Leaf size={Math.round(16 * scale)} color={colors.success} />}
          {visualKey === "understand" && <Droplets size={Math.round(16 * scale)} color={colors.primary} />}
          {visualKey === "grow" && <Trees size={Math.round(16 * scale)} color={colors.primary} />}
          {size >= 180 && (
            <AppText variant="caption" weight={600} color="textPrimary">
              {visualKey === "welcome" ? "Thriving" : visualKey === "understand" ? "Watering" : "Garden"}
            </AppText>
          )}
        </View>
      </Animated.View>

      {size >= 170 && (
        <View style={[styles.cornerSparkle, { backgroundColor: colors.accent }]}>
          {visualKey === "grow" ? (
            <Flower2 size={14} color={colors.onAccent} />
          ) : (
            <Sparkles size={14} color={colors.onAccent} />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  outerAura: {
    position: "absolute",
    borderWidth: 1,
  },
  innerCircle: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    overflow: "hidden",
  },
  sceneCenter: {
    alignItems: "center",
    justifyContent: "center",
  },
  floatingTopRight: {
    position: "absolute",
    top: spacing[8],
    right: 0,
  },
  floatingBottomLeft: {
    position: "absolute",
    bottom: spacing[12],
    left: 0,
  },
  pillBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[4],
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[8],
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  cornerSparkle: {
    position: "absolute",
    top: spacing[24],
    left: spacing[12],
    width: 28,
    height: 28,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
});
