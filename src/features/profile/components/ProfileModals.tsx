import Constants from "expo-constants";
import CheckCircle2 from "lucide-react-native/icons/check-circle-2";
import LogOut from "lucide-react-native/icons/log-out";
import { useState } from "react";
import { Image, StyleSheet, View, type ImageSourcePropType } from "react-native";

import { AppBadge, AppButton, AppDivider, AppInput, AppModal, AppText } from "@/components";
import { APP_NAME, APP_PRODUCT, APP_TAGLINE } from "@/constants/app";
import type { AuthUser } from "@/features/authentication/types";
import { validateConfirmPassword, validateNameField, validatePasswordField } from "@/features/authentication/validation";
import { useAuthStore } from "@/store/auth";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const lightEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-emblem.png");
const darkEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-icon-adaptive.png");

type ModalBaseProps = {
  onClose: () => void;
  reduceMotion: boolean;
};

export function EditProfileModal({ user, onClose, reduceMotion }: ModalBaseProps & { user: AuthUser }) {
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const [name, setName] = useState(user.name);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    const validationError = validateNameField(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError(undefined);
    const result = await updateProfile(name);
    setSaving(false);

    if (result.ok) {
      onClose();
      return;
    }
    setError(result.error);
  }

  return (
    <AppModal
      visible
      title="Edit Profile"
      onClose={onClose}
      closeOnBackdrop={false}
      keyboardAware
      animationType={reduceMotion ? "none" : "fade"}
      footer={
        <View style={styles.modalActions}>
          <AppButton label="Cancel" variant="secondary" onPress={onClose} disabled={saving} style={styles.actionBtn} />
          <AppButton label="Save changes" variant="primary" loading={saving} onPress={handleSave} style={styles.actionBtn} />
        </View>
      }
    >
      <AppInput
        label="Display name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (error) setError(undefined);
        }}
        placeholder="Enter your full name"
        autoCapitalize="words"
        autoComplete="name"
        returnKeyType="done"
        onSubmitEditing={handleSave}
        error={error}
        editable={!saving}
      />
      <AppInput
        label="Email address"
        value={user.email}
        editable={false}
        message="Email is tied to your verified account and cannot be changed here."
      />
    </AppModal>
  );
}

export function AccountInfoModal({ user, onClose, reduceMotion }: ModalBaseProps & { user: AuthUser }) {
  return (
    <AppModal
      visible
      title="Account Information"
      onClose={onClose}
      keyboardAware={false}
      animationType={reduceMotion ? "none" : "fade"}
      footer={<AppButton label="Done" variant="primary" fullWidth onPress={onClose} />}
    >
      <View style={styles.infoList}>
        <InfoRow label="Display name" value={user.name} />
        <AppDivider />
        <InfoRow label="Email address" value={user.email} />
        <AppDivider />
        <View style={styles.infoRow}>
          <AppText variant="bodySmall" color="textSecondary">Account status</AppText>
          {user.verified ? (
            <AppBadge label="Verified" status="success" icon={CheckCircle2} />
          ) : (
            <AppBadge label="Pending verification" status="warning" />
          )}
        </View>
        <AppDivider />
        <InfoRow label="Account ID" value={user.id} mono />
      </View>
    </AppModal>
  );
}

function InfoRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <View style={styles.infoRow}>
      <AppText variant="bodySmall" color="textSecondary">{label}</AppText>
      <AppText variant={mono ? "caption" : "bodyMedium"} weight={600} align="right" style={styles.infoValue}>
        {value}
      </AppText>
    </View>
  );
}

export function ChangePasswordModal({ onClose, reduceMotion }: ModalBaseProps) {
  const changePassword = useAuthStore((s) => s.changePassword);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [updated, setUpdated] = useState(false);

  async function handleSubmit() {
    if (!currentPassword) {
      setError("Current password is required.");
      return;
    }
    const newPasswordError = validatePasswordField(newPassword);
    if (newPasswordError) {
      setError(newPasswordError);
      return;
    }
    const confirmError = validateConfirmPassword(newPassword, confirmPassword);
    if (confirmError) {
      setError(confirmError);
      return;
    }

    setSaving(true);
    setError(undefined);
    const result = await changePassword(currentPassword, newPassword);
    setSaving(false);

    if (result.ok) {
      setUpdated(true);
      return;
    }
    setError(result.error);
  }

  if (updated) {
    return (
      <AppModal
        visible
        title="Password updated"
        onClose={onClose}
        keyboardAware={false}
        animationType={reduceMotion ? "none" : "fade"}
        footer={<AppButton label="Done" variant="primary" fullWidth onPress={onClose} />}
      >
        <AppText variant="bodyMedium" color="textSecondary">
          Your password has been updated for this account. Use your new password next time you sign in.
        </AppText>
      </AppModal>
    );
  }

  return (
    <AppModal
      visible
      title="Change Password"
      onClose={onClose}
      closeOnBackdrop={false}
      keyboardAware
      animationType={reduceMotion ? "none" : "fade"}
      footer={
        <View style={styles.modalActions}>
          <AppButton label="Cancel" variant="secondary" onPress={onClose} disabled={saving} style={styles.actionBtn} />
          <AppButton label="Update password" variant="primary" loading={saving} onPress={handleSubmit} style={styles.actionBtn} />
        </View>
      }
    >
      <AppInput
        label="Current password"
        value={currentPassword}
        onChangeText={(text) => {
          setCurrentPassword(text);
          if (error) setError(undefined);
        }}
        placeholder="Enter current password"
        secureTextEntry
        autoComplete="current-password"
        editable={!saving}
      />
      <AppInput
        label="New password"
        value={newPassword}
        onChangeText={(text) => {
          setNewPassword(text);
          if (error) setError(undefined);
        }}
        placeholder="At least 8 characters"
        secureTextEntry
        autoComplete="new-password"
        editable={!saving}
      />
      <AppInput
        label="Confirm new password"
        value={confirmPassword}
        onChangeText={(text) => {
          setConfirmPassword(text);
          if (error) setError(undefined);
        }}
        placeholder="Re-enter new password"
        secureTextEntry
        autoComplete="new-password"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
        editable={!saving}
      />
      {error && (
        <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">
          {error}
        </AppText>
      )}
    </AppModal>
  );
}

export function AboutGrowMateModal({ onClose, reduceMotion }: ModalBaseProps) {
  const { scheme } = useResolvedTheme();
  const appVersion = Constants.expoConfig?.version ?? "0.1.0";

  return (
    <AppModal
      visible
      title={`About ${APP_NAME}`}
      onClose={onClose}
      keyboardAware={false}
      animationType={reduceMotion ? "none" : "fade"}
      footer={<AppButton label="Close" variant="primary" fullWidth onPress={onClose} />}
    >
      <View style={styles.aboutHero}>
        <View style={styles.aboutEmblemFrame}>
          <Image
            source={scheme === "dark" ? darkEmblem : lightEmblem}
            style={[styles.aboutEmblem, scheme === "dark" && styles.darkEmblem]}
            resizeMode="contain"
            aria-hidden
          />
        </View>
        <View style={styles.aboutCopy}>
          <AppText variant="bodyLarge" weight={700}>{APP_NAME} — {APP_PRODUCT}</AppText>
          <AppText variant="bodySmall" color="textSecondary" align="center">{APP_TAGLINE}</AppText>
        </View>
      </View>
      <AppDivider />
      <InfoRow label="Version" value={`v${appVersion}`} />
      <AppDivider />
      <AppText variant="caption" color="textSecondary">
        GrowMate helps you track your plants, care schedules, and watering routines locally on your device.
      </AppText>
    </AppModal>
  );
}

export function LogoutConfirmModal({
  onClose,
  onConfirm,
  reduceMotion,
}: ModalBaseProps & { onConfirm: () => void }) {
  const logout = useAuthStore((s) => s.logout);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string>();

  async function handleConfirm() {
    if (loggingOut) return;
    setLoggingOut(true);
    setError(undefined);
    const result = await logout();
    if (result.ok) {
      onConfirm();
      return;
    }
    setError(result.error);
    setLoggingOut(false);
  }

  return (
    <AppModal
      visible
      title="Log out of GrowMate?"
      description="You will be returned to the login screen. Your saved garden and preferences remain on this device."
      onClose={loggingOut ? () => undefined : onClose}
      closeOnBackdrop={!loggingOut}
      keyboardAware={false}
      animationType={reduceMotion ? "none" : "fade"}
      footer={
        <View style={styles.modalActions}>
          <AppButton label="Cancel" variant="secondary" onPress={onClose} disabled={loggingOut} style={styles.actionBtn} />
          <AppButton
            label="Log out"
            variant="primary"
            leadingIcon={LogOut}
            loading={loggingOut}
            onPress={handleConfirm}
            style={styles.actionBtn}
          />
        </View>
      }
    >
      {error && (
        <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">
          {error}
        </AppText>
      )}
    </AppModal>
  );
}

const styles = StyleSheet.create({
  modalActions: { flexDirection: "row", gap: spacing[12] },
  actionBtn: { flex: 1 },
  infoList: { gap: spacing[12] },
  infoRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing[12] },
  infoValue: { flex: 1 },
  aboutHero: { alignItems: "center", gap: spacing[12], paddingVertical: spacing[8] },
  aboutEmblemFrame: { width: spacing[48], height: spacing[48], overflow: "hidden", alignItems: "center", justifyContent: "center" },
  aboutEmblem: { width: "100%", height: "100%" },
  darkEmblem: { transform: [{ scale: 1.8 }] },
  aboutCopy: { alignItems: "center", gap: spacing[4] },
});
