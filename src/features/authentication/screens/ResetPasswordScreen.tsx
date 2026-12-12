import { useRouter } from "expo-router";
import { Lock } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import { AppCard, AppHeader, AppHeading, AppInput, AppScreen, AppText } from "@/components";
import { AuthPrimaryButton } from "@/features/authentication/components/AuthPrimaryButton";
import { PasswordStrengthMeter } from "@/features/authentication/components/PasswordStrengthMeter";
import {
  validateConfirmPassword,
  validatePasswordField,
} from "@/features/authentication/validation";
import { useAuthStore } from "@/store/auth";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export function ResetPasswordScreen() {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const resetPassword = useAuthStore((s) => s.resetPassword);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleReset = useCallback(() => {
    if (submittingRef.current) return;

    const nextPasswordError = validatePasswordField(newPassword);
    const nextConfirmError = validateConfirmPassword(newPassword, confirmPassword);
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);
    setFormError(undefined);

    if (nextPasswordError || nextConfirmError) return;

    submittingRef.current = true;
    setSubmitting(true);

    const result = resetPassword(newPassword);
    if (!result.ok) {
      submittingRef.current = false;
      setSubmitting(false);
      setFormError(result.error);
      return;
    }

    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace("/password-reset-success");
  }, [newPassword, confirmPassword, resetPassword, router]);

  return (
    <AppScreen
      scrollable
      keyboardAware
      header={<AppHeader title="Reset Password" onBack={() => router.back()} backLabel="Back" />}
      contentStyle={styles.screen}
    >
      <View style={styles.content}>
        <View style={styles.hero}>
          <AppHeading variant="heading1" align="center">
            Create a New Password
          </AppHeading>
          <AppText variant="bodyMedium" color="textSecondary" align="center" style={styles.subtitle}>
            Choose a strong password to protect your GrowMate account.
          </AppText>
        </View>

        <View style={styles.form}>
          {formError && (
            <AppCard
              border="strong"
              padding={12}
              style={{ borderColor: colors.errorText }}
            >
              <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">
                {formError}
              </AppText>
            </AppCard>
          )}

          <AppInput
            label="New Password"
            placeholder="Minimum 8 characters"
            value={newPassword}
            onChangeText={(text) => {
              setNewPassword(text);
              if (passwordError) setPasswordError(undefined);
              if (confirmError) setConfirmError(undefined);
            }}
            error={passwordError}
            leadingIcon={Lock}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="next"
          />

          <PasswordStrengthMeter password={newPassword} />

          <AppInput
            label="Confirm New Password"
            placeholder="Re-enter your new password"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              if (confirmError) setConfirmError(undefined);
            }}
            error={confirmError}
            leadingIcon={Lock}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={handleReset}
          />

          <AuthPrimaryButton
            label="Reset Password"
            showArrow
            loading={submitting}
            onPress={handleReset}
            accessibilityLabel="Reset Password"
            accessibilityHint="Saves your new password"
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
    gap: spacing[24],
  },
  hero: {
    alignItems: "center",
    gap: spacing[8],
  },
  subtitle: {
    maxWidth: 340,
  },
  form: {
    width: "100%",
    gap: spacing[16],
  },
});
