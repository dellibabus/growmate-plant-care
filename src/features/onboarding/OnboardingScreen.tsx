import { useRouter } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type ListRenderItemInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { AppBadge, AppButton, AppHeading, AppScreen, AppText } from "@/components";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";
import { ONBOARDING_SLIDES, type OnboardingSlide } from "./onboarding-data";
import { OnboardingIllustration } from "./OnboardingIllustration";
import { OnboardingPagination } from "./OnboardingPagination";
import { saveOnboardingCompletion } from "./onboarding-storage";

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList<OnboardingSlide>);

const NEXT_ENTRY_ROUTE = "/login" as const;

type SlidePageProps = {
  item: OnboardingSlide;
  width: number;
  illustrationSize: number;
  active: boolean;
  narrow: boolean;
  compact: boolean;
  reduceMotion: boolean;
};

function SlidePage({
  item,
  width,
  illustrationSize,
  active,
  narrow,
  compact,
  reduceMotion,
}: SlidePageProps) {
  const entrance = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      entrance.set(1);
      return;
    }

    entrance.set(
      withTiming(active ? 1 : 0.72, {
        duration: 280,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [active, reduceMotion, entrance]);

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 1 : entrance.get(),
    transform: [
      {
        translateY: reduceMotion ? 0 : (1 - entrance.get()) * spacing[12],
      },
    ],
  }));

  return (
    <ScrollView
      style={{ width }}
      contentContainerStyle={[
        styles.slideScrollContent,
        compact && styles.slideScrollContentCompact,
      ]}
      showsVerticalScrollIndicator={false}
      bounces={false}
      nestedScrollEnabled
    >
      <Animated.View style={[styles.slideInner, compact && styles.slideInnerCompact, contentAnimatedStyle]}>
        <OnboardingIllustration
          visualKey={item.visualKey}
          size={illustrationSize}
          active={active}
          reduceMotion={reduceMotion}
        />

        <View style={[styles.copyBlock, compact && styles.copyBlockCompact]}>
          <AppBadge label={item.eyebrow} status="info" />
          <AppHeading
            variant={narrow || compact ? "heading2" : "heading1"}
            color="textPrimary"
            align="center"
          >
            {item.title}
          </AppHeading>
          <AppText
            variant={compact ? "bodySmall" : "bodyMedium"}
            color="textSecondary"
            align="center"
            style={styles.description}
          >
            {item.description}
          </AppText>
        </View>
      </Animated.View>
    </ScrollView>
  );
}

export function OnboardingScreen() {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const navigatingRef = useRef(false);
  const [completionError, setCompletionError] = useState<string>();
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const scrollX = useSharedValue(0);
  const lastReportedIndex = useSharedValue(0);

  const narrow = width < 360;
  const compact = height < 660;
  const illustrationSize = Math.round(
    Math.max(132, Math.min(256, width * 0.62, height * 0.3)),
  );
  const isLastSlide = activeIndex === ONBOARDING_SLIDES.length - 1;

  const syncIndexFromOffset = useCallback(
    (offsetX: number) => {
      if (width <= 0) return;
      const clamped = Math.max(
        0,
        Math.min(ONBOARDING_SLIDES.length - 1, Math.round(offsetX / width)),
      );
      if (clamped !== activeIndexRef.current) {
        activeIndexRef.current = clamped;
        setActiveIndex(clamped);
      }
    },
    [width],
  );

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const x = event.contentOffset.x;
      scrollX.set(x);
      if (width > 0) {
        const nextIndex = Math.max(
          0,
          Math.min(ONBOARDING_SLIDES.length - 1, Math.round(x / width)),
        );
        if (nextIndex !== lastReportedIndex.get()) {
          lastReportedIndex.set(nextIndex);
          runOnJS(syncIndexFromOffset)(x);
        }
      }
    },
  });

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      syncIndexFromOffset(event.nativeEvent.contentOffset.x);
    },
    [syncIndexFromOffset],
  );

  const goToSlide = useCallback(
    (index: number) => {
      const target = Math.max(0, Math.min(ONBOARDING_SLIDES.length - 1, index));
      activeIndexRef.current = target;
      lastReportedIndex.set(target);
      setActiveIndex(target);
      listRef.current?.scrollToOffset({
        offset: target * width,
        animated: !reduceMotion,
      });
    },
    [width, reduceMotion, lastReportedIndex],
  );

  const completeOnboarding = useCallback(async () => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;
    setCompletionError(undefined);
    try {
      await saveOnboardingCompletion();
    } catch {
      setCompletionError("Could not save onboarding progress. Please try again.");
      navigatingRef.current = false;
      return;
    }
    router.replace(NEXT_ENTRY_ROUTE);
  }, [router]);

  const handlePrimaryAction = useCallback(() => {
    if (isLastSlide) {
      void completeOnboarding();
      return;
    }
    goToSlide(activeIndex + 1);
  }, [isLastSlide, completeOnboarding, goToSlide, activeIndex]);

  const renderSlide = useCallback(
    ({ item, index }: ListRenderItemInfo<OnboardingSlide>) => (
      <SlidePage
        item={item}
        width={width}
        illustrationSize={illustrationSize}
        active={index === activeIndex}
        narrow={narrow}
        compact={compact}
        reduceMotion={reduceMotion}
      />
    ),
    [width, illustrationSize, activeIndex, narrow, compact, reduceMotion],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<OnboardingSlide> | null | undefined, index: number) => ({
      length: width,
      offset: width * index,
      index,
    }),
    [width],
  );

  return (
    <AppScreen padded={false}>
      <View style={[styles.topBar, compact && styles.topBarCompact]}>
        <View
          pointerEvents={isLastSlide ? "none" : "auto"}
          aria-hidden={isLastSlide}
          importantForAccessibility={isLastSlide ? "no-hide-descendants" : "auto"}
          style={isLastSlide && styles.hiddenSkip}
        >
          <AppButton
            label="Skip"
            variant="ghost"
            size="small"
            onPress={() => router.replace(NEXT_ENTRY_ROUTE)}
            accessibilityLabel="Skip onboarding"
            accessibilityHint="Skips the introduction and continues to the next screen"
          />
        </View>
      </View>

      <AnimatedFlatList
        ref={listRef}
        key={`onboarding-pager-${Math.round(width)}`}
        data={ONBOARDING_SLIDES}
        keyExtractor={(item) => item.id}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
        decelerationRate="fast"
        getItemLayout={getItemLayout}
        initialScrollIndex={activeIndex}
        onScroll={scrollHandler}
        onMomentumScrollEnd={handleMomentumEnd}
        scrollEventThrottle={16}
        style={styles.pager}
      />

      <View style={[styles.footer, compact && styles.footerCompact]}>
        <OnboardingPagination
          slides={ONBOARDING_SLIDES}
          activeIndex={activeIndex}
          slideWidth={width}
          scrollX={scrollX}
          reduceMotion={reduceMotion}
          onSelectSlide={goToSlide}
        />

        {completionError && (
          <AppText align="center" color="errorText" variant="bodySmall" accessibilityRole="alert">{completionError}</AppText>
        )}
        <View
          style={[
            styles.ctaContainer,
            {
              backgroundColor: colors.primary,
              borderRadius: radii.large,
            },
          ]}
        >
          <AppButton
            label={isLastSlide ? "Get Started" : "Next"}
            variant="primary"
            size="large"
            fullWidth
            onPress={handlePrimaryAction}
            style={{
              height: 56,
              minHeight: 56,
              paddingVertical: 0,
              borderRadius: radii.large,
              backgroundColor: colors.primary,
              borderColor: colors.primary,
              justifyContent: "center",
            }}
            accessibilityLabel={isLastSlide ? "Get Started" : "Next slide"}
            accessibilityHint={
              isLastSlide
                ? "Completes onboarding and continues to the next screen"
                : "Advances to the next onboarding slide"
            }
          />
          <View pointerEvents="none" aria-hidden style={styles.ctaArrowOverlay}>
            <ArrowRight size={22} color={colors.onPrimary} />
          </View>
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[8],
    paddingBottom: spacing[4],
  },
  topBarCompact: {
    paddingTop: spacing[4],
    paddingBottom: 0,
  },
  hiddenSkip: {
    opacity: 0,
  },
  pager: {
    flex: 1,
  },
  slideScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingVertical: spacing[16],
  },
  slideScrollContentCompact: {
    paddingVertical: spacing[8],
  },
  slideInner: {
    alignItems: "center",
    gap: spacing[24],
    maxWidth: 480,
    width: "100%",
    alignSelf: "center",
  },
  slideInnerCompact: {
    gap: spacing[16],
  },
  copyBlock: {
    alignItems: "center",
    gap: spacing[12],
    width: "100%",
  },
  copyBlockCompact: {
    gap: spacing[8],
  },
  description: {
    maxWidth: 360,
  },
  footer: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[8],
    paddingBottom: spacing[24],
    gap: spacing[16],
    alignItems: "center",
  },
  footerCompact: {
    paddingTop: spacing[4],
    paddingBottom: spacing[16],
    gap: spacing[8],
  },
  ctaContainer: {
    position: "relative",
    justifyContent: "center",
    width: "100%",
    height: 56,
  },
  ctaArrowOverlay: {
    position: "absolute",
    right: spacing[20],
    top: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
});
