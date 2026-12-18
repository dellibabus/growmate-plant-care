import { useRouter } from "expo-router";
import { Check, Lock, Mail, User } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppButton, AppCard, AppInput, AppScreen, AppText } from "@/components";
import { AuthBrandHeader } from "@/features/authentication/components/AuthBrandHeader";
import { AuthDivider } from "@/features/authentication/components/AuthDivider";
import { AuthPrimaryButton } from "@/features/authentication/components/AuthPrimaryButton";
import { GoogleAuthButton } from "@/features/authentication/components/GoogleAuthButton";
import { signInWithGoogleBoundary } from "@/features/authentication/google-auth";
import {
  validateConfirmPassword,
  validateEmailField,
  validateNameField,
  validatePasswordField,
} from "@/features/authentication/validation";
import { useAuthStore } from "@/store/auth";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export function RegisterScreen() {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const register = useAuthStore((s) => s.register);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [nameError, setNameError] = useState<string | undefined>();
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const [termsError, setTermsError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [googleNotice, setGoogleNotice] = useState<string | undefined>();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleRegister = useCallback(async () => {
    if (submittingRef.current) return;

    const nextNameError = validateNameField(name);
    const nextEmailError = validateEmailField(email);
    const nextPasswordError = validatePasswordField(password);
    const nextConfirmError = validateConfirmPassword(password, confirmPassword);
    const nextTermsError = acceptedTerms
      ? undefined
      : "Please accept the Terms and Privacy Policy to continue.";

    setNameError(nextNameError);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);
    setTermsError(nextTermsError);
    setFormError(undefined);
    setGoogleNotice(undefined);

    if (
      nextNameError ||
      nextEmailError ||
      nextPasswordError ||
      nextConfirmError ||
      nextTermsError
    ) {
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    const result = await register({ name, email, password });
    submittingRef.current = false;
    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    router.push("/verify-email");
  }, [name, email, password, confirmPassword, acceptedTerms, register, router]);

  const handleGoogleSignUp = useCallback(async () => {
    if (googleLoading || submittingRef.current) return;
    setFormError(undefined);
    setGoogleNotice(undefined);
    setGoogleLoading(true);

    const result = await signInWithGoogleBoundary();
    setGoogleLoading(false);

    if (!result.ok) {
      setGoogleNotice(result.error);
    }
  }, [googleLoading]);

  return (
    <AppScreen scrollable keyboardAware contentStyle={styles.screen}>
      <View style={styles.content}>
        <AuthBrandHeader
          title="Create Your Account"
          subtitle="Start growing a healthier, happier garden."
        />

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

          {googleNotice && (
            <AppCard padding={12}>
              <AppText variant="bodySmall" color="textSecondary">
                {googleNotice}
              </AppText>
            </AppCard>
          )}

          <AppInput
            label="Full Name"
            placeholder="Alex Rivera"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (nameError) setNameError(undefined);
              if (formError) setFormError(undefined);
            }}
            error={nameError}
            leadingIcon={User}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
          />

          <AppInput
            label="Email Address"
            placeholder="you@example.com"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (emailError) setEmailError(undefined);
              if (formError) setFormError(undefined);
            }}
            error={emailError}
            leadingIcon={Mail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
          />

          <AppInput
            label="Password"
            placeholder="Minimum 8 characters"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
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

          <AppInput
            label="Confirm Password"
            placeholder="Re-enter your password"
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
          />

          <View style={styles.termsBlock}>
            <Pressable
              onPress={() => {
                setAcceptedTerms((prev) => !prev);
                if (termsError) setTermsError(undefined);
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: acceptedTerms }}
              accessibilityLabel="I agree to the Terms of Service and Privacy Policy"
              style={styles.checkboxRow}
            >
              <View
                style={[
                  styles.checkbox,
                  {
                    backgroundColor: acceptedTerms ? colors.primary : colors.surface,
                    borderColor: termsError
                      ? colors.errorText
                      : acceptedTerms
                        ? colors.primary
                        : colors.borderStrong,
                  },
                ]}
              >
                {acceptedTerms && <Check size={14} color={colors.onPrimary} strokeWidth={3} />}
              </View>
              <AppText variant="bodySmall" color="textSecondary" style={styles.termsLabel}>
                I agree to the{" "}
                <AppText
                  variant="bodySmall"
                  weight={600}
                  color="primary"
                  onPress={(event) => {
                    event.stopPropagation();
                    router.push("/legal/terms");
                  }}
                >
                  Terms of Service
                </AppText>{" "}
                and{" "}
                <AppText
                  variant="bodySmall"
                  weight={600}
                  color="primary"
                  onPress={(event) => {
                    event.stopPropagation();
                    router.push("/legal/privacy");
                  }}
                >
                  Privacy Policy
                </AppText>
                .
              </AppText>
            </Pressable>

            <View style={styles.legalLinksRow}>
              <AppButton
                useNativePressableStyle
                size="small"
                variant="ghost"
                label="Terms of Service"
                accessibilityHint="Opens Terms of Service"
                onPress={() => router.push("/legal/terms")}
              />
              <AppButton
                useNativePressableStyle
                size="small"
                variant="ghost"
                label="Privacy Policy"
                accessibilityHint="Opens Privacy Policy"
                onPress={() => router.push("/legal/privacy")}
              />
            </View>

            {termsError && (
              <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">
                {termsError}
              </AppText>
            )}
          </View>

          <AuthPrimaryButton
            label="Create Account"
            showArrow
            loading={submitting}
            disabled={googleLoading}
            onPress={handleRegister}
            accessibilityLabel="Create Account"
            accessibilityHint="Submits your registration and sends a verification code"
          />

          <AuthDivider label="OR SIGN UP WITH" />

          <GoogleAuthButton
            loading={googleLoading}
            disabled={submitting}
            onPress={() => {
              void handleGoogleSignUp();
            }}
          />
        </View>

        <View style={styles.footerRow}>
          <AppText variant="bodyMedium" color="textSecondary">
            Already have an account?
          </AppText>
          <AppButton
            label="Sign In"
            variant="ghost"
            size="small"
            onPress={() => router.replace("/login")}
            accessibilityLabel="Sign In"
            accessibilityHint="Returns to the sign in screen"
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
    gap: spacing[20],
  },
  form: {
    width: "100%",
    gap: spacing[16],
  },
  termsBlock: {
    gap: spacing[4],
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[12],
    minHeight: layout.minTouchTarget,
    paddingVertical: spacing[4],
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radii.small,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  termsLabel: {
    flex: 1,
    flexShrink: 1,
  },
  legalLinksRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing[8],
    paddingLeft: spacing[32],
  },
  footerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[4],
  },
});
