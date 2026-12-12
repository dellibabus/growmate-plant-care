import { useRouter } from "expo-router";
import { MailCheck } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import { AppButton, AppCard, AppHeader, AppHeading, AppScreen, AppText } from "@/components";
import { AuthPrimaryButton } from "@/features/authentication/components/AuthPrimaryButton";
import { OtpInputGrid } from "@/features/authentication/components/OtpInputGrid";
import { OTP_LENGTH, OTP_RESEND_SECONDS } from "@/features/authentication/validation";
import { useAuthStore } from "@/store/auth";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export function VerifyEmailScreen() {
  const router = useRouter();
  const { colors } = useResolvedTheme();

  const pendingRegistration = useAuthStore((s) => s.pendingRegistration);
  const verifyRegistrationOtp = useAuthStore((s) => s.verifyRegistrationOtp);
  const resendOtp = useAuthStore((s) => s.resendOtp);
  const clearPendingRegistration = useAuthStore((s) => s.clearPendingRegistration);

  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [statusMessage, setStatusMessage] = useState<string | undefined>();
  const [countdown, setCountdown] = useState(OTP_RESEND_SECONDS);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleVerify = useCallback(() => {
    if (submittingRef.current) return;

    if (otp.trim().length < OTP_LENGTH) {
      setError(`Please enter all ${OTP_LENGTH} digits of your verification code.`);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError(undefined);
    setStatusMessage(undefined);

    const result = verifyRegistrationOtp(otp);
    if (!result.ok) {
      submittingRef.current = false;
      setSubmitting(false);
      setError(result.error);
      return;
    }

    // Registration OTP verified: session is now authenticated; go directly to /home.
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace("/home");
  }, [otp, verifyRegistrationOtp, router]);

  const handleResend = useCallback(() => {
    if (countdown > 0) return;
    setError(undefined);
    const result = resendOtp("registration");
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setCountdown(OTP_RESEND_SECONDS);
    setStatusMessage("A new verification code has been sent to your email.");
  }, [countdown, resendOtp]);

  const handleChangeEmail = useCallback(() => {
    clearPendingRegistration();
    router.replace("/register");
  }, [clearPendingRegistration, router]);

  return (
    <AppScreen
      scrollable
      keyboardAware
      header={<AppHeader title="Email Verification" onBack={handleChangeEmail} backLabel="Change email" />}
      contentStyle={styles.screen}
    >
      <View style={styles.content}>
        <View style={styles.hero}>
          <View style={[styles.iconBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <MailCheck size={32} color={colors.primary} aria-hidden />
          </View>
          <AppHeading variant="heading1" align="center">
            Verify Your Email
          </AppHeading>
          <AppText variant="bodyMedium" color="textSecondary" align="center">
            Enter the 6-digit verification code sent to
          </AppText>
          <AppText variant="label" color="textPrimary" align="center">
            {pendingRegistration?.email ?? ""}
          </AppText>
        </View>

        {statusMessage && (
          <AppCard padding={12}>
            <AppText variant="bodySmall" color="successText" align="center">
              {statusMessage}
            </AppText>
          </AppCard>
        )}

        <OtpInputGrid
          value={otp}
          onChange={(next) => {
            setOtp(next);
            if (error) setError(undefined);
          }}
          error={error}
          disabled={submitting}
        />

        <AuthPrimaryButton
          label="Verify & Continue"
          showArrow
          loading={submitting}
          onPress={handleVerify}
          accessibilityLabel="Verify and Continue"
          accessibilityHint="Verifies your email and opens your GrowMate home"
        />

        <View style={styles.actions}>
          <View style={styles.resendRow}>
            <AppText variant="bodySmall" color="textSecondary">
              Didn&apos;t receive the code?
            </AppText>
            <AppButton
              label={countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
              variant="ghost"
              size="small"
              disabled={countdown > 0 || submitting}
              onPress={handleResend}
              accessibilityLabel={countdown > 0 ? `Resend code available in ${countdown} seconds` : "Resend verification code"}
            />
          </View>

          <AppButton
            label="Change Email"
            variant="ghost"
            size="small"
            disabled={submitting}
            onPress={handleChangeEmail}
            accessibilityLabel="Change Email"
            accessibilityHint="Returns to registration to edit your email address"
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
  actions: {
    alignItems: "center",
    gap: spacing[4],
  },
  resendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[4],
  },
});
