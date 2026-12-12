import type { AuthResult, AuthUser } from "./types";

export type GoogleOAuthConfig = {
  iosClientId?: string;
  androidClientId?: string;
  webClientId?: string;
};

/**
 * Integration boundary for future Expo-compatible Google OAuth
 * (e.g., expo-auth-session/providers/google).
 * Returns false until real OAuth client IDs are configured via environment.
 */
export function getGoogleOAuthConfig(): GoogleOAuthConfig {
  return {
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || undefined,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
  };
}

export function isGoogleOAuthConfigured(): boolean {
  const config = getGoogleOAuthConfig();
  return Boolean(config.iosClientId || config.androidClientId || config.webClientId);
}

export async function signInWithGoogleBoundary(): Promise<AuthResult<AuthUser>> {
  if (!isGoogleOAuthConfigured()) {
    return {
      ok: false,
      error:
        "Google Sign-In is not configured yet for this development build. Please use email and password or register with an email address.",
    };
  }

  return {
    ok: false,
    error: "Google OAuth provider handler is not connected in this phase.",
  };
}
