import Constants from "expo-constants";
import { useRouter } from "expo-router";
import Bell from "lucide-react-native/icons/bell";
import Droplets from "lucide-react-native/icons/droplets";
import FileText from "lucide-react-native/icons/file-text";
import Info from "lucide-react-native/icons/info";
import KeyRound from "lucide-react-native/icons/key-round";
import LayoutGrid from "lucide-react-native/icons/layout-grid";
import List from "lucide-react-native/icons/list";
import LogOut from "lucide-react-native/icons/log-out";
import Monitor from "lucide-react-native/icons/monitor";
import Moon from "lucide-react-native/icons/moon";
import ShieldCheck from "lucide-react-native/icons/shield-check";
import Sprout from "lucide-react-native/icons/sprout";
import Sun from "lucide-react-native/icons/sun";
import UserCog from "lucide-react-native/icons/user-cog";
import UserRound from "lucide-react-native/icons/user-round";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { AccessibilityInfo, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppScreen, AppText } from "@/components";
import type { AuthUser } from "@/features/authentication/types";
import type { GardenView } from "@/features/garden/types";
import { HomeTabBar, type HomeDestination } from "@/features/home/components/HomeActions";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import {
  AboutGrowMateModal,
  AccountInfoModal,
  ChangePasswordModal,
  EditProfileModal,
  LogoutConfirmModal,
} from "@/features/profile/components/ProfileModals";
import {
  SegmentedSelector,
  SettingsRow,
  SettingsRowDivider,
  SettingsSection,
  SettingsToggleRow,
  type SegmentedOption,
} from "@/features/profile/components/SettingsPrimitives";
import { usePreferences } from "@/store/preferences";
import { layout, spacing } from "@/theme/spacing";
import type { ThemePreference } from "@/theme/theme";
import { useResolvedTheme } from "@/theme/theme-provider";

type ProfileModalId = "edit-profile" | "account-info" | "change-password" | "about" | "logout";

const themeOptions: readonly SegmentedOption<ThemePreference>[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

const gardenViewOptions: readonly SegmentedOption<GardenView>[] = [
  { value: "grid", label: "Grid", icon: LayoutGrid },
  { value: "list", label: "List", icon: List },
];

export function ProfileScreen({ user }: { user: AuthUser }) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const themePreference = usePreferences((s) => s.themePreference);
  const setThemePreference = usePreferences((s) => s.setThemePreference);
  const defaultGardenView = usePreferences((s) => s.defaultGardenView);
  const setDefaultGardenView = usePreferences((s) => s.setDefaultGardenView);
  const notifications = usePreferences((s) => s.notifications);
  const setNotificationPreference = usePreferences((s) => s.setNotificationPreference);

  const [activeModal, setActiveModal] = useState<ProfileModalId | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  const appVersion = Constants.expoConfig?.version ?? "0.1.0";

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  function selectDestination(destination: HomeDestination) {
    if (destination === "profile") {
      scroll.current?.scrollTo({ y: 0, animated: !reduceMotion });
    } else if (destination === "home") {
      router.dismissTo("/home");
    } else if (destination === "garden") {
      router.navigate("/garden");
    } else if (destination === "explore") {
      router.navigate("/explore");
    } else if (destination === "scan") {
      router.navigate("/scan");
    }
  }

  function handleLogoutSuccess() {
    setActiveModal(null);
    if (router.canDismiss()) router.dismissAll();
    router.replace("/login");
  }

  return (
    <AppScreen safeArea={false} padded={false}>
      <SafeAreaView edges={["top", "left", "right"]} style={styles.frame}>
        <ScrollView
          ref={scroll}
          style={styles.frame}
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <ProfileHeader user={user} onEditProfile={() => setActiveModal("edit-profile")} />

            <SettingsSection title="Account">
              <SettingsRow
                icon={UserCog}
                title="Edit Profile"
                subtitle="Update your display name"
                onPress={() => setActiveModal("edit-profile")}
              />
              <SettingsRowDivider />
              <SettingsRow
                icon={UserRound}
                title="Account Information"
                subtitle="Email and verification details"
                onPress={() => setActiveModal("account-info")}
              />
              <SettingsRowDivider />
              <SettingsRow
                icon={KeyRound}
                title="Change Password"
                subtitle="Update your local account password"
                onPress={() => setActiveModal("change-password")}
              />
            </SettingsSection>

            <SettingsSection title="Appearance">
              <SegmentedSelector
                label="Theme"
                subtitle="Applies immediately and saves across restarts"
                options={themeOptions}
                value={themePreference}
                onChange={setThemePreference}
              />
            </SettingsSection>

            <SettingsSection title="Notifications">
              <SettingsToggleRow
                icon={Droplets}
                title="Watering reminders"
                subtitle="Save preference for watering alerts"
                value={notifications.wateringReminders}
                onValueChange={(next) => setNotificationPreference("wateringReminders", next)}
              />
              <SettingsRowDivider />
              <SettingsToggleRow
                icon={Sprout}
                title="Plant care reminders"
                subtitle="Save preference for soil and general care"
                value={notifications.plantCareReminders}
                onValueChange={(next) => setNotificationPreference("plantCareReminders", next)}
              />
              <SettingsRowDivider />
              <SettingsToggleRow
                icon={Bell}
                title="General notifications"
                subtitle="Save preference for tips and updates"
                value={notifications.generalNotifications}
                onValueChange={(next) => setNotificationPreference("generalNotifications", next)}
              />
              <SettingsRowDivider />
              <SettingsRow
                icon={Bell}
                title="Notifications Center"
                subtitle="View care alerts and garden updates"
                onPress={() => router.push("/notifications")}
              />
              <View style={[styles.noticeBar, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
                <Info size={16} color={colors.textSecondary} style={styles.noticeIcon} aria-hidden />
                <AppText variant="caption" color="textSecondary" style={styles.noticeText}>
                  Preferences are saved on this device only. Device push notifications will become available after notification services are connected.
                </AppText>
              </View>
            </SettingsSection>

            <SettingsSection title="Preferences">
              <SegmentedSelector
                label="Default garden view"
                subtitle="Choose how My Garden opens by default"
                options={gardenViewOptions}
                value={defaultGardenView}
                onChange={setDefaultGardenView}
              />
            </SettingsSection>

            <SettingsSection title="About & Legal">
              <SettingsRow
                icon={Info}
                title="About GrowMate"
                subtitle="App details and version"
                value={`v${appVersion}`}
                onPress={() => setActiveModal("about")}
              />
              <SettingsRowDivider />
              <SettingsRow
                icon={ShieldCheck}
                title="Privacy Policy"
                subtitle="How GrowMate handles your data"
                onPress={() => router.push("/legal/privacy")}
              />
              <SettingsRowDivider />
              <SettingsRow
                icon={FileText}
                title="Terms of Service"
                subtitle="Guidelines for using GrowMate"
                onPress={() => router.push("/legal/terms")}
              />
            </SettingsSection>

            <View style={styles.logoutGroup}>
              <SettingsSection title="Account Actions">
                <SettingsRow
                  icon={LogOut}
                  title="Log out"
                  subtitle="Sign out of your account on this device"
                  tone="danger"
                  onPress={() => setActiveModal("logout")}
                />
              </SettingsSection>
              <AppText variant="caption" color="textSecondary" align="center">
                Signed in as {user.email}
              </AppText>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      <SafeAreaView edges={["bottom", "left", "right"]} style={{ backgroundColor: colors.surface }}>
        <HomeTabBar activeTab="profile" onSelect={selectDestination} />
      </SafeAreaView>

      {activeModal === "edit-profile" && (
        <EditProfileModal user={user} reduceMotion={reduceMotion} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === "account-info" && (
        <AccountInfoModal user={user} reduceMotion={reduceMotion} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === "change-password" && (
        <ChangePasswordModal reduceMotion={reduceMotion} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === "about" && (
        <AboutGrowMateModal reduceMotion={reduceMotion} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === "logout" && (
        <LogoutConfirmModal
          reduceMotion={reduceMotion}
          onClose={() => setActiveModal(null)}
          onConfirm={handleLogoutSuccess}
        />
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1 },
  scrollContent: { paddingTop: spacing[12], paddingBottom: spacing[24] },
  content: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    gap: spacing[20],
  },
  noticeBar: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[8],
    paddingHorizontal: spacing[16],
    paddingVertical: spacing[12],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  noticeIcon: { marginTop: 2 },
  noticeText: { flex: 1 },
  logoutGroup: { gap: spacing[8] },
});
