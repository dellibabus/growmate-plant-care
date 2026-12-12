import { create } from "zustand";

import type {
  AuthResult,
  AuthUser,
  OtpPurpose,
  PendingPasswordReset,
  PendingRegistration,
} from "@/features/authentication/types";
import { mockAuthService, type RegisterInput } from "@/services/mock-auth-service";

type AuthState = {
  isAuthenticated: boolean;
  currentUser: AuthUser | null;
  isLoading: boolean;
  pendingRegistration: PendingRegistration | null;
  pendingPasswordReset: PendingPasswordReset | null;

  register: (input: RegisterInput) => AuthResult<PendingRegistration>;
  verifyRegistrationOtp: (otp: string) => AuthResult<AuthUser>;
  login: (email: string, password: string) => AuthResult<AuthUser>;
  requestPasswordReset: (email: string) => AuthResult<{ email: string }>;
  verifyPasswordResetOtp: (otp: string) => AuthResult<{ email: string }>;
  resetPassword: (newPassword: string) => AuthResult<void>;
  resendOtp: (purpose: OtpPurpose) => AuthResult<void>;
  clearPendingRegistration: () => void;
  clearPendingPasswordReset: () => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  isAuthenticated: false,
  currentUser: null,
  isLoading: false,
  pendingRegistration: null,
  pendingPasswordReset: null,

  register: (input) => {
    set({ isLoading: true });
    const result = mockAuthService.register(input);
    if (result.ok) {
      set({
        isLoading: false,
        pendingRegistration: result.data,
      });
    } else {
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
    const result = mockAuthService.verifyRegistrationOtp(pending.email, otp);
    if (result.ok) {
      set({
        isLoading: false,
        isAuthenticated: true,
        currentUser: result.data,
        pendingRegistration: null,
      });
    } else {
      set({ isLoading: false });
    }
    return result;
  },

  login: (email, password) => {
    set({ isLoading: true });
    const result = mockAuthService.login(email, password);
    if (result.ok) {
      set({
        isLoading: false,
        isAuthenticated: true,
        currentUser: result.data,
        pendingRegistration: null,
        pendingPasswordReset: null,
      });
    } else {
      set({ isLoading: false });
    }
    return result;
  },

  requestPasswordReset: (email) => {
    set({ isLoading: true });
    const result = mockAuthService.requestPasswordReset(email);
    if (result.ok) {
      set({
        isLoading: false,
        pendingPasswordReset: { email: result.data.email, otpVerified: false },
      });
    } else {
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
    const result = mockAuthService.verifyPasswordResetOtp(pending.email, otp);
    if (result.ok) {
      set({
        isLoading: false,
        pendingPasswordReset: { email: result.data.email, otpVerified: true },
      });
    } else {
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
    const result = mockAuthService.resetPassword(pending.email, newPassword);
    if (result.ok) {
      // Do NOT authenticate the user after password reset.
      set({
        isLoading: false,
        pendingPasswordReset: null,
      });
    } else {
      set({ isLoading: false });
    }
    return result;
  },

  resendOtp: (purpose) => {
    const email =
      purpose === "registration"
        ? get().pendingRegistration?.email
        : get().pendingPasswordReset?.email;
    if (!email) {
      return { ok: false, error: "No active verification email found." };
    }
    return mockAuthService.resendOtp(email, purpose);
  },

  clearPendingRegistration: () => {
    const email = get().pendingRegistration?.email;
    mockAuthService.clearPendingRegistration(email);
    set({ pendingRegistration: null });
  },

  clearPendingPasswordReset: () => {
    set({ pendingPasswordReset: null });
  },

  logout: () => {
    mockAuthService.logout();
    set({
      isAuthenticated: false,
      currentUser: null,
      isLoading: false,
      pendingRegistration: null,
      pendingPasswordReset: null,
    });
  },
}));
