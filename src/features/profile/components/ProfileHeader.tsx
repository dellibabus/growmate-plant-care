import CheckCircle2 from "lucide-react-native/icons/check-circle-2";
import Pencil from "lucide-react-native/icons/pencil";
import { Image, Pressable, StyleSheet, View, type ImageSourcePropType } from "react-native";

import { AppAvatar, AppBadge, AppCard, AppHeading, AppText } from "@/components";
import { APP_NAME } from "@/constants/app";
import type { AuthUser } from "@/features/authentication/types";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const lightEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-emblem.png");
const darkEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-icon-adaptive.png");
const wordmark: ImageSourcePropType = require("../../../../assets/branding/growmate-wordmark.png");

type Props = {
  user: AuthUser;
  onEditProfile: () => void;
};

export function ProfileHeader({ user, onEditProfile }: Props) {
  const { colors, scheme } = useResolvedTheme();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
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
        <View style={styles.copy}>
          <AppHeading variant="heading1" style={styles.title}>Profile & Settings</AppHeading>
          <AppText variant="bodySmall" color="textSecondary">
            Manage your account, appearance, and garden preferences.
          </AppText>
        </View>
      </View>

      <AppCard elevation="subtle" style={styles.profileCard}>
        <View style={styles.profileRow}>
          <View style={[styles.avatarHalo, { borderColor: `${colors.primary}33`, backgroundColor: colors.background }]}>
            <AppAvatar name={user.name} size="large" />
          </View>

          <View style={styles.identity}>
            <View style={styles.nameRow}>
              <AppHeading variant="heading3" numberOfLines={2} style={styles.name}>
                {user.name}
              </AppHeading>
              {user.verified && (
                <AppBadge
                  label="Verified"
                  status="success"
                  icon={CheckCircle2}
                  accessibilityLabel="Verified account"
                />
              )}
            </View>
            <AppText variant="bodySmall" color="textSecondary" numberOfLines={2}>
              {user.email}
            </AppText>
          </View>
        </View>

        <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
          <Pressable
            cssInterop={false}
            accessibilityRole="button"
            accessibilityLabel="Edit Profile"
            onPress={onEditProfile}
            style={({ pressed }) => [
              styles.editPill,
              {
                backgroundColor: colors.background,
                borderColor: colors.borderStrong,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Pencil size={16} color={colors.primary} aria-hidden />
            <AppText variant="bodySmall" weight={600} color="primary">
              Edit Profile
            </AppText>
          </Pressable>
        </View>
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing[16] },
  header: { gap: spacing[8] },
  brand: { flexDirection: "row", alignItems: "center", gap: spacing[4] },
  emblemFrame: { width: spacing[24], height: spacing[24], overflow: "hidden", alignItems: "center", justifyContent: "center" },
  emblem: { width: "100%", height: "100%" },
  darkEmblem: { transform: [{ scale: 1.8 }] },
  wordmark: { width: 88, height: 18, flexShrink: 1 },
  copy: { gap: spacing[4] },
  title: { letterSpacing: -0.9 },
  profileCard: {
    padding: spacing[20],
    gap: spacing[16],
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[16],
  },
  avatarHalo: {
    padding: 3,
    borderRadius: radii.pill,
    borderWidth: 1.5,
  },
  identity: {
    flex: 1,
    minWidth: 0,
    gap: spacing[4],
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing[8],
  },
  name: {
    flexShrink: 1,
  },
  cardFooter: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing[12],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  editPill: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing[16],
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[8],
  },
});
