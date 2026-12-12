import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";

import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";
import type { OnboardingSlide } from "./onboarding-data";

type OnboardingPaginationProps = {
  slides: readonly OnboardingSlide[];
  activeIndex: number;
  slideWidth: number;
  scrollX: SharedValue<number>;
  reduceMotion: boolean;
  onSelectSlide: (index: number) => void;
};

type PaginationDotProps = {
  index: number;
  slide: OnboardingSlide;
  total: number;
  isActive: boolean;
  slideWidth: number;
  scrollX: SharedValue<number>;
  reduceMotion: boolean;
  onPress: () => void;
};

const INACTIVE_WIDTH = spacing[8];
const ACTIVE_WIDTH = spacing[24];
const DOT_HEIGHT = spacing[8];

function PaginationDot({
  index,
  slide,
  total,
  isActive,
  slideWidth,
  scrollX,
  reduceMotion,
  onPress,
}: PaginationDotProps) {
  const { colors } = useResolvedTheme();

  const animatedDotStyle = useAnimatedStyle(() => {
    if (reduceMotion || slideWidth <= 0) {
      return {
        width: isActive ? ACTIVE_WIDTH : INACTIVE_WIDTH,
        opacity: isActive ? 1 : 0.45,
      };
    }

    const inputRange = [
      (index - 1) * slideWidth,
      index * slideWidth,
      (index + 1) * slideWidth,
    ];

    return {
      width: interpolate(
        scrollX.get(),
        inputRange,
        [INACTIVE_WIDTH, ACTIVE_WIDTH, INACTIVE_WIDTH],
        Extrapolation.CLAMP,
      ),
      opacity: interpolate(
        scrollX.get(),
        inputRange,
        [0.4, 1, 0.4],
        Extrapolation.CLAMP,
      ),
    };
  }, [index, isActive, slideWidth, reduceMotion]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={`Slide ${index + 1} of ${total}: ${slide.title}`}
      style={styles.hitTarget}
    >
      <Animated.View
        style={[
          styles.dot,
          { backgroundColor: isActive ? colors.primary : colors.borderStrong },
          animatedDotStyle,
        ]}
      />
    </Pressable>
  );
}

export function OnboardingPagination({
  slides,
  activeIndex,
  slideWidth,
  scrollX,
  reduceMotion,
  onSelectSlide,
}: OnboardingPaginationProps) {
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={`Onboarding progress, slide ${activeIndex + 1} of ${slides.length}`}
      style={styles.row}
    >
      {slides.map((slide, index) => (
        <PaginationDot
          key={slide.id}
          index={index}
          slide={slide}
          total={slides.length}
          isActive={index === activeIndex}
          slideWidth={slideWidth}
          scrollX={scrollX}
          reduceMotion={reduceMotion}
          onPress={() => onSelectSlide(index)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  hitTarget: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    height: DOT_HEIGHT,
    borderRadius: radii.pill,
  },
});
