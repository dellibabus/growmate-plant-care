import { useRouter } from "expo-router";
import { RotateCcw, Sprout } from "lucide-react-native";
import { useCallback, useRef } from "react";
import { StyleSheet, View } from "react-native";

import { AppBadge, AppButton, AppCard, AppHeading, AppScreen, AppText } from "@/components";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

/**
 * Temporary placeholder destination after completing Onboarding (Screen 02).
 * Replace the navigation target in OnboardingScreen once the next application
 * entry screen (e.g., Authentication / Login) is implemented.
 */
export function OnboardingCompletePlaceholder() {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const navigatingRef = useRef(false);

  const handleReplay = useCallback(() => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;
    router.replace("/onboarding");
  }, [router]);

  return (
    <AppScreen scrollable contentStyle={styles.screen}>
      <AppCard style={styles.card}>
        <View style={styles.iconRow}>
          <Sprout size={32} color={colors.primary} aria-hidden />
          <AppBadge label="Screen 02 Complete" status="success" />
        </View>

        <AppHeading variant="heading2" color="textPrimary">
          Onboarding Complete
        </AppHeading>

        <AppText variant="bodyMedium" color="textSecondary">
          This is a temporary placeholder destination for GrowMate. The next application entry
          screen will be connected here in a later phase.
        </AppText>

        <AppButton
          label="Replay Onboarding"
          variant="outline"
          leadingIcon={RotateCcw}
          onPress={handleReplay}
          accessibilityLabel="Replay onboarding"
          accessibilityHint="Returns to the first onboarding slide"
        />
      </AppCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing[24],
  },
  card: {
    width: "100%",
    maxWidth: 420,
    gap: spacing[16],
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
