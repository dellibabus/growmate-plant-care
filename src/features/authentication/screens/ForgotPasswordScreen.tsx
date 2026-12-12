import { useRouter } from "expo-router";
import { KeyRound, Mail } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import { AppButton, AppCard, AppHeader, AppHeading, AppInput, AppScreen, AppText } from "@/components";
import { AuthPrimaryButton } from "@/features/authentication/components/AuthPrimaryButton";
import { validateEmailField } from "@/features/authentication/validation";
import { useAuthStore } from "@/store/auth";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export function ForgotPasswordScreen() {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const requestPasswordReset = useAuthStore((s) => s.requestPasswordReset);

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [neutralNotice, setNeutralNotice] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleSendCode = useCallback(() => {
    if (submittingRef.current) return;

    const nextEmailError = validateEmailField(email);
    setEmailError(nextEmailError);
    if (nextEmailError) return;

    submittingRef.current = true;
    setSubmitting(true);

    const result = requestPasswordReset(email);
    submittingRef.current = false;
    setSubmitting(false);

    if (!result.ok) {
      setEmailError(result.error);
      return;
    }

    setNeutralNotice(
      "If an account matches this email, a 6-digit verification code has been prepared.",
    );
    router.push("/reset-password-otp");
  }, [email, requestPasswordReset, router]);

  return (
    <AppScreen
      scrollable
      keyboardAware
      header={<AppHeader title="Password Recovery" onBack={() => router.back()} backLabel="Back to Login" />}
      contentStyle={styles.screen}
    >
      <View style={styles.content}>
        <View style={styles.hero}>
          <View style={[styles.iconBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <KeyRound size={30} color={colors.primary} aria-hidden />
          </View>
          <AppHeading variant="heading1" align="center">
            Forgot Password?
          </AppHeading>
          <AppText variant="bodyMedium" color="textSecondary" align="center" style={styles.subtitle}>
            Enter your email address and we&apos;ll send a verification code to reset your password.
          </AppText>
        </View>

        {neutralNotice && (
          <AppCard padding={12}>
            <AppText variant="bodySmall" color="textSecondary" align="center">
              {neutralNotice}
            </AppText>
          </AppCard>
        )}

        <View style={styles.form}>
          <AppInput
            label="Email Address"
            placeholder="you@example.com"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (emailError) setEmailError(undefined);
            }}
            error={emailError}
            leadingIcon={Mail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="done"
            onSubmitEditing={handleSendCode}
          />

          <AuthPrimaryButton
            label="Send Verification Code"
            showArrow
            loading={submitting}
            onPress={handleSendCode}
            accessibilityLabel="Send Verification Code"
            accessibilityHint="Sends a password reset verification code to your email"
          />
        </View>

        <View style={styles.footer}>
          <AppButton
            label="Back to Login"
            variant="ghost"
            size="small"
            onPress={() => router.replace("/login")}
            accessibilityLabel="Back to Login"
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
  iconBadge: {
    width: 68,
    height: 68,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[8],
  },
  subtitle: {
    maxWidth: 340,
  },
  form: {
    width: "100%",
    gap: spacing[16],
  },
  footer: {
    alignItems: "center",
  },
});
