import { useRouter } from "expo-router";
import { LogOut, Sprout } from "lucide-react-native";
import { useCallback, useRef } from "react";
import { Image, StyleSheet, View, type ImageSourcePropType } from "react-native";

import { AppBadge, AppButton, AppCard, AppHeading, AppScreen, AppText } from "@/components";
import { APP_NAME } from "@/constants/app";
import { useAuthStore } from "@/store/auth";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const lightEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-emblem.png");
const darkEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-icon-adaptive.png");

export function HomePlaceholderScreen() {
  const router = useRouter();
  const { scheme, colors } = useResolvedTheme();
  const currentUser = useAuthStore((s) => s.currentUser);
  const logout = useAuthStore((s) => s.logout);
  const loggingOutRef = useRef(false);

  const handleLogout = useCallback(() => {
    if (loggingOutRef.current) return;
    loggingOutRef.current = true;
    logout();
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace("/login");
  }, [logout, router]);

  return (
    <AppScreen scrollable contentStyle={styles.screen}>
      <View style={styles.content}>
        <View style={styles.brandRow}>
          <View style={styles.logoFrame}>
            <Image
              source={scheme === "dark" ? darkEmblem : lightEmblem}
              style={[styles.logo, scheme === "dark" && styles.paddedLogo]}
              resizeMode="contain"
              aria-hidden
            />
          </View>
          <AppText variant="label" color="primary" weight={700}>
            {APP_NAME}
          </AppText>
        </View>

        <View style={styles.welcomeBlock}>
          <AppHeading variant="heading1" align="center">
            Welcome, {currentUser?.name ?? "Gardener"}!
          </AppHeading>
          <AppText variant="bodyLarge" color="textSecondary" align="center">
            Your garden journey starts here.
          </AppText>
        </View>

        <AppCard padding={20} gap={12} style={styles.placeholderCard}>
          <View style={styles.cardHeader}>
            <Sprout size={24} color={colors.primary} aria-hidden />
            <AppBadge label="Authenticated Session" status="success" />
          </View>

          <AppHeading variant="heading3">
            Home Dashboard Placeholder
          </AppHeading>

          <AppText variant="bodyMedium" color="textSecondary">
            Signed in as {currentUser?.email ?? "unknown"}. The full Home Dashboard, garden tracker,
            and care schedule will be built in the next phase.
          </AppText>
        </AppCard>

        <View style={styles.logoutWrap}>
          <AppButton
            label="Log Out"
            variant="outline"
            size="large"
            fullWidth
            leadingIcon={LogOut}
            onPress={handleLogout}
            accessibilityLabel="Log Out"
            accessibilityHint="Signs out and returns to the login screen"
          />
        </View>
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
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[8],
  },
  logoFrame: {
    width: 40,
    height: 40,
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
  welcomeBlock: {
    alignItems: "center",
    gap: spacing[8],
  },
  placeholderCard: {
    width: "100%",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logoutWrap: {
    width: "100%",
  },
});
