"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAuthStore = void 0;
const zustand_1 = require("zustand");
const mock_auth_service_1 = require("@/services/mock-auth-service");
exports.useAuthStore = (0, zustand_1.create)()((set, get) => ({
    isAuthenticated: false,
    currentUser: null,
    isLoading: false,
    pendingRegistration: null,
    pendingPasswordReset: null,
    register: (input) => {
        set({ isLoading: true });
        const result = mock_auth_service_1.mockAuthService.register(input);
        if (result.ok) {
            set({
                isLoading: false,
                pendingRegistration: result.data,
            });
        }
        else {
            set({ isLoading: false });
        }
        return result;
    },
    verifyRegistrationOtp: (otp) => {
        const pending = get().pendingRegistration;
        if (!pending) {
            return { ok: false, error: "No pending registration found. Please register again." };
        }
        set({ isLoading: true });
        const result = mock_auth_service_1.mockAuthService.verifyRegistrationOtp(pending.email, otp);
        if (result.ok) {
            set({
                isLoading: false,
                isAuthenticated: true,
                currentUser: result.data,
                pendingRegistration: null,
            });
        }
        else {
            set({ isLoading: false });
        }
        return result;
    },
    login: (email, password) => {
        set({ isLoading: true });
        const result = mock_auth_service_1.mockAuthService.login(email, password);
        if (result.ok) {
            set({
                isLoading: false,
                isAuthenticated: true,
                currentUser: result.data,
                pendingRegistration: null,
                pendingPasswordReset: null,
            });
        }
        else {
            set({ isLoading: false });
        }
        return result;
    },
    requestPasswordReset: (email) => {
        set({ isLoading: true });
        const result = mock_auth_service_1.mockAuthService.requestPasswordReset(email);
        if (result.ok) {
            set({
                isLoading: false,
                pendingPasswordReset: { email: result.data.email, otpVerified: false },
            });
        }
        else {
            set({ isLoading: false });
        }
        return result;
    },
    verifyPasswordResetOtp: (otp) => {
        const pending = get().pendingPasswordReset;
        if (!pending) {
            return { ok: false, error: "Password reset session expired. Please request a new code." };
        }
        set({ isLoading: true });
        const result = mock_auth_service_1.mockAuthService.verifyPasswordResetOtp(pending.email, otp);
        if (result.ok) {
            set({
                isLoading: false,
                pendingPasswordReset: { email: result.data.email, otpVerified: true },
            });
        }
        else {
            set({ isLoading: false });
        }
        return result;
    },
    resetPassword: (newPassword) => {
        const pending = get().pendingPasswordReset;
        if (!pending || !pending.otpVerified) {
            return { ok: false, error: "Please verify your reset code first." };
        }
        set({ isLoading: true });
        const result = mock_auth_service_1.mockAuthService.resetPassword(pending.email, newPassword);
        if (result.ok) {
            // Do NOT authenticate the user after password reset.
            set({
                isLoading: false,
                pendingPasswordReset: null,
            });
        }
        else {
            set({ isLoading: false });
        }
        return result;
    },
    resendOtp: (purpose) => {
        const email = purpose === "registration"
            ? get().pendingRegistration?.email
            : get().pendingPasswordReset?.email;
        if (!email) {
            return { ok: false, error: "No active verification email found." };
        }
        return mock_auth_service_1.mockAuthService.resendOtp(email, purpose);
    },
    clearPendingRegistration: () => {
        const email = get().pendingRegistration?.email;
        mock_auth_service_1.mockAuthService.clearPendingRegistration(email);
        set({ pendingRegistration: null });
    },
    clearPendingPasswordReset: () => {
        set({ pendingPasswordReset: null });
    },
    logout: () => {
        mock_auth_service_1.mockAuthService.logout();
        set({
            isAuthenticated: false,
            currentUser: null,
            isLoading: false,
            pendingRegistration: null,
            pendingPasswordReset: null,
        });
    },
}));
