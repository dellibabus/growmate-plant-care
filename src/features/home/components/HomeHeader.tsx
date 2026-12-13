import { Bell } from "lucide-react-native";
import { useEffect, useState } from "react";
import { AppState, Image, StyleSheet, View, type ImageSourcePropType } from "react-native";

import { AppHeading, AppIconButton, AppText } from "@/components";
import { APP_NAME } from "@/constants/app";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const lightEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-emblem.png");
const darkEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-icon-adaptive.png");
const wordmark: ImageSourcePropType = require("../../../../assets/branding/growmate-wordmark.png");

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

type Props = { name: string; unread: boolean; onNotifications: () => void };

export function HomeHeader({ name, unread, onNotifications }: Props) {
  const { colors, scheme } = useResolvedTheme();
  const [greeting, setGreeting] = useState(getGreeting);

  useEffect(() => {
    const refresh = () => setGreeting(getGreeting());
    const timer = setInterval(refresh, 60_000);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <View style={styles.brand}>
          <View style={styles.logoFrame}>
            <Image
              source={scheme === "dark" ? darkEmblem : lightEmblem}
              style={[styles.logo, scheme === "dark" && styles.darkLogo]}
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
        <View>
          <AppIconButton
            cssInterop={false}
            icon={Bell}
            size="small"
            variant="secondary"
            accessibilityLabel={unread ? "Notifications, unread" : "Notifications"}
            onPress={onNotifications}
            style={styles.bell}
          />
          {unread && (
            <View
              pointerEvents="none"
              aria-hidden
              style={[styles.unread, { backgroundColor: colors.accent, borderColor: colors.surface }]}
            />
          )}
        </View>
      </View>
      <View style={styles.greeting}>
        <AppHeading variant="heading1" style={styles.title}>{greeting}, {name}.</AppHeading>
        <AppText variant="bodySmall" color="textSecondary">A little care goes a long way.</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing[16] },
  brandRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { flexDirection: "row", alignItems: "center", gap: spacing[8], flexShrink: 1 },
  wordmark: { width: 108, height: 22, flexShrink: 1 },
  logoFrame: { width: 32, height: 32, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  logo: { width: "100%", height: "100%" },
  darkLogo: { transform: [{ scale: 1.8 }] },
  bell: { borderRadius: radii.pill },
  unread: { position: "absolute", top: 10, right: 10, width: 10, height: 10, borderRadius: radii.pill, borderWidth: 2 },
  greeting: { gap: spacing[4] },
  title: { letterSpacing: -0.9 },
});
