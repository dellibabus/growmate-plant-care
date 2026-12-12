import { useRouter } from "expo-router";
import { Lock, Mail } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppButton, AppCard, AppInput, AppScreen, AppText } from "@/components";
import { AuthBrandHeader } from "@/features/authentication/components/AuthBrandHeader";
import { AuthDivider } from "@/features/authentication/components/AuthDivider";
import { AuthPrimaryButton } from "@/features/authentication/components/AuthPrimaryButton";
import { GoogleAuthButton } from "@/features/authentication/components/GoogleAuthButton";
import { signInWithGoogleBoundary } from "@/features/authentication/google-auth";
import { validateEmailField } from "@/features/authentication/validation";
import { useAuthStore } from "@/store/auth";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export function LoginScreen() {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [googleNotice, setGoogleNotice] = useState<string | undefined>();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleSignIn = useCallback(() => {
    if (submittingRef.current) return;

    const nextEmailError = validateEmailField(email);
    const nextPasswordError = password ? undefined : "Password is required.";
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setFormError(undefined);
    setGoogleNotice(undefined);

    if (nextEmailError || nextPasswordError) return;

    submittingRef.current = true;
    setSubmitting(true);

    const result = login(email, password);
    if (!result.ok) {
      submittingRef.current = false;
      setSubmitting(false);
      setFormError(result.error);
      return;
    }

    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace("/home");
  }, [email, password, login, router]);

  const handleGoogleSignIn = useCallback(async () => {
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
          title="Welcome Back!"
          subtitle="Continue your journey towards a greener life."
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
            placeholder="Enter your password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (passwordError) setPasswordError(undefined);
              if (formError) setFormError(undefined);
            }}
            error={passwordError}
            leadingIcon={Lock}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="password"
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={handleSignIn}
          />

          <View style={styles.forgotRow}>
            <Pressable
              onPress={() => router.push("/forgot-password")}
              accessibilityRole="link"
              accessibilityLabel="Forgot Password"
              style={styles.inlineTouchTarget}
            >
              <AppText variant="label" color="primary">
                Forgot Password?
              </AppText>
            </Pressable>
          </View>

          <AuthPrimaryButton
            label="Sign In"
            showArrow
            loading={submitting}
            disabled={googleLoading}
            onPress={handleSignIn}
            accessibilityLabel="Sign In"
            accessibilityHint="Signs in to your GrowMate account"
          />

          <AuthDivider label="OR CONTINUE WITH" />

          <GoogleAuthButton
            loading={googleLoading}
            disabled={submitting}
            onPress={() => {
              void handleGoogleSignIn();
            }}
          />
        </View>

        <View style={styles.footerRow}>
          <AppText variant="bodyMedium" color="textSecondary">
            New to GrowMate?
          </AppText>
          <AppButton
            label="Create Account"
            variant="ghost"
            size="small"
            onPress={() => router.push("/register")}
            accessibilityLabel="Create Account"
            accessibilityHint="Opens the registration screen"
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
  form: {
    width: "100%",
    gap: spacing[16],
  },
  forgotRow: {
    alignItems: "flex-end",
    marginTop: -spacing[4],
  },
  inlineTouchTarget: {
    minHeight: layout.minTouchTarget,
    justifyContent: "center",
    paddingHorizontal: spacing[4],
  },
  footerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[4],
  },
});
