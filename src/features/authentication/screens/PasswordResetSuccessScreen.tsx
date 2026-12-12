import { useRouter } from "expo-router";
import { CheckCircle2, Sprout } from "lucide-react-native";
import { useCallback, useRef } from "react";
import { StyleSheet, View } from "react-native";

import { AppHeading, AppScreen, AppText } from "@/components";
import { AuthPrimaryButton } from "@/features/authentication/components/AuthPrimaryButton";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export function PasswordResetSuccessScreen() {
  const router = useRouter();
  const { colors, shadows } = useResolvedTheme();
  const navigatingRef = useRef(false);

  const handleBackToLogin = useCallback(() => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace("/login");
  }, [router]);

  return (
    <AppScreen scrollable contentStyle={styles.screen}>
      <View style={styles.content}>
        <View
          style={[
            styles.badgeOuter,
            { backgroundColor: colors.surface, borderColor: colors.border },
            shadows.raised,
          ]}
        >
          <CheckCircle2 size={44} color={colors.success} aria-hidden />
          <View style={[styles.sproutPill, { backgroundColor: colors.primaryLight }]}>
            <Sprout size={16} color={colors.onAccent} aria-hidden />
          </View>
        </View>

        <View style={styles.copy}>
          <AppHeading variant="heading1" align="center">
            Password Updated!
          </AppHeading>
          <AppText variant="bodyMedium" color="textSecondary" align="center" style={styles.description}>
            Your password has been successfully changed.
          </AppText>
        </View>

        <AuthPrimaryButton
          label="Back to Login"
          showArrow
          onPress={handleBackToLogin}
          accessibilityLabel="Back to Login"
          accessibilityHint="Returns to the sign in screen"
        />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: spacing[24],
  },
  content: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    alignItems: "center",
    gap: spacing[24],
  },
  badgeOuter: {
    width: 96,
    height: 96,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  sproutPill: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: {
    alignItems: "center",
    gap: spacing[8],
  },
  description: {
    maxWidth: 320,
  },
});
