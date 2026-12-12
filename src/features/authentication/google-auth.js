"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGoogleOAuthConfig = getGoogleOAuthConfig;
exports.isGoogleOAuthConfigured = isGoogleOAuthConfigured;
exports.signInWithGoogleBoundary = signInWithGoogleBoundary;
/**
 * Integration boundary for future Expo-compatible Google OAuth
 * (e.g., expo-auth-session/providers/google).
 * Returns false until real OAuth client IDs are configured via environment.
 */
function getGoogleOAuthConfig() {
    return {
        iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
        androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || undefined,
        webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || undefined,
    };
}
function isGoogleOAuthConfigured() {
    const config = getGoogleOAuthConfig();
    return Boolean(config.iosClientId || config.androidClientId || config.webClientId);
}
async function signInWithGoogleBoundary() {
    if (!isGoogleOAuthConfigured()) {
        return {
            ok: false,
            error: "Google Sign-In is not configured yet for this development build. Please use email and password or register with an email address.",
        };
    }
    return {
        ok: false,
        error: "Google OAuth provider handler is not connected in this phase.",
    };
}
