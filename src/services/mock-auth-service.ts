import { randomUUID } from "expo-crypto";

import type { AuthResult, AuthUser, OtpPurpose } from "@/features/authentication/types";
import { normalizeEmail, validateEmailField, validateNameField, validatePasswordField } from "@/features/authentication/validation";
import {
  createPasswordVerifier, matchesPassword, readMockAuth, writeMockAuth,
  type MockAccountRecord, type MockAuthState,
} from "./mock-auth-storage";

/**
 * Development-only OTP code for local mock verification flows.
 * Never treat this constant as production security.
 */
export const DEV_AUTH_OTP = "230703";

const OTP_TTL_MS = 10 * 60 * 1000;

type PendingRegistrationRecord = {
  name: string;
  email: string;
  password: string;
  otp: string;
  expiresAt: number;
};

type PendingPasswordResetRecord = {
  email: string;
  purpose: "password_reset";
  otp: string;
  verified: boolean;
  expiresAt: number;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

const pendingRegistrations = new Map<string, PendingRegistrationRecord>();
const pendingPasswordResets = new Map<string, PendingPasswordResetRecord>();
let storageQueue = Promise.resolve();

function withStorage<T>(action: (state: MockAuthState) => Promise<AuthResult<T>>): Promise<AuthResult<T>> {
  const result = storageQueue.then(async () => {
    try {
      return await action(await readMockAuth());
    } catch {
      return { ok: false as const, error: "Could not access saved accounts. Please try again." };
    }
  });
  storageQueue = result.then(() => undefined);
  return result;
}

function toPublicUser(record: MockAccountRecord): AuthUser {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    verified: record.verified,
  };
}

export const mockAuthService = {
  restoreSession(): Promise<AuthResult<AuthUser | null>> {
    return withStorage(async ({ accounts, sessionUserId }) => {
      const account = accounts.find(({ id }) => id === sessionUserId);
      return { ok: true, data: account ? toPublicUser(account) : null };
    });
  },

  async register({ name, email, password }: RegisterInput): Promise<AuthResult<{ name: string; email: string }>> {
    const nameError = validateNameField(name);
    if (nameError) return { ok: false, error: nameError };

    const emailError = validateEmailField(email);
    if (emailError) return { ok: false, error: emailError };

    const passwordError = validatePasswordField(password);
    if (passwordError) return { ok: false, error: passwordError };

    const normalized = normalizeEmail(email);
    return withStorage(async ({ accounts }) => {
      if (accounts.some((account) => account.email === normalized)) {
        return { ok: false, error: "An account with this email already exists." };
      }
      const trimmedName = name.trim();
      pendingRegistrations.set(normalized, {
        name: trimmedName,
        email: normalized,
        password,
        otp: DEV_AUTH_OTP,
        expiresAt: Date.now() + OTP_TTL_MS,
      });
      return { ok: true, data: { name: trimmedName, email: normalized } };
    });
  },

  verifyRegistrationOtp(email: string, otp: string): Promise<AuthResult<AuthUser>> {
    const normalized = normalizeEmail(email);
    return withStorage(async (state) => {
      const pending = pendingRegistrations.get(normalized);
      if (!pending) {
        return { ok: false, error: "No pending registration found. Please register again." };
      }
      if (Date.now() > pending.expiresAt) {
        return { ok: false, error: "Verification code expired. Please tap Resend OTP." };
      }
      if (otp.trim() !== pending.otp) {
        return { ok: false, error: "Invalid verification code. Please check and try again." };
      }
      if (state.accounts.some((account) => account.email === normalized)) {
        return { ok: false, error: "An account with this email already exists." };
      }

      const newAccount: MockAccountRecord = {
        id: randomUUID(),
        name: pending.name,
        email: pending.email,
        verifier: await createPasswordVerifier(pending.password),
        verified: true,
        createdAt: Date.now(),
      };
      if (pendingRegistrations.get(normalized) !== pending) {
        return { ok: false, error: "No pending registration found. Please register again." };
      }
      await writeMockAuth({ ...state, accounts: [...state.accounts, newAccount], sessionUserId: newAccount.id });
      pendingRegistrations.delete(normalized);
      return { ok: true, data: toPublicUser(newAccount) };
    });
  },

  async login(email: string, password: string): Promise<AuthResult<AuthUser>> {
    const emailError = validateEmailField(email);
    if (emailError) return { ok: false, error: emailError };
    if (!password) return { ok: false, error: "Password is required." };

    const normalized = normalizeEmail(email);
    return withStorage(async (state) => {
      const record = state.accounts.find((account) => account.email === normalized);
      if (!record || !(await matchesPassword(password, record))) {
        return { ok: false, error: "Invalid email or password." };
      }
      await writeMockAuth({ ...state, sessionUserId: record.id });
      return { ok: true, data: toPublicUser(record) };
    });
  },

  requestPasswordReset(email: string): AuthResult<{ email: string }> {
    const emailError = validateEmailField(email);
    if (emailError) return { ok: false, error: emailError };

    const normalized = normalizeEmail(email);
    pendingPasswordResets.set(normalized, {
      email: normalized,
      purpose: "password_reset",
      otp: DEV_AUTH_OTP,
      verified: false,
      expiresAt: Date.now() + OTP_TTL_MS,
    });

    // Always return a neutral success result without revealing account existence.
    return { ok: true, data: { email: normalized } };
  },

  verifyPasswordResetOtp(email: string, otp: string): AuthResult<{ email: string }> {
    const normalized = normalizeEmail(email);
    const pending = pendingPasswordResets.get(normalized);
    if (!pending || pending.purpose !== "password_reset") {
      return { ok: false, error: "Password reset session expired. Please request a new code." };
    }

    if (Date.now() > pending.expiresAt) {
      return { ok: false, error: "Verification code expired. Please tap Resend OTP." };
    }

    if (otp.trim() !== pending.otp) {
      return { ok: false, error: "Invalid verification code. Please check and try again." };
    }

    pending.verified = true;
    return { ok: true, data: { email: normalized } };
  },

  async resetPassword(email: string, newPassword: string): Promise<AuthResult<void>> {
    const passwordError = validatePasswordField(newPassword);
    if (passwordError) return { ok: false, error: passwordError };
    const normalized = normalizeEmail(email);

    return withStorage(async (state) => {
      const pending = pendingPasswordResets.get(normalized);
      if (!pending?.verified) {
        return { ok: false, error: "Please verify your reset code before setting a new password." };
      }

      const existing = state.accounts.find((account) => account.email === normalized);
      if (existing) {
        const verifier = await createPasswordVerifier(newPassword);
        if (pendingPasswordResets.get(normalized) !== pending || !pending.verified) {
          return { ok: false, error: "Please verify your reset code before setting a new password." };
        }
        const accounts = state.accounts.map((account) => account.id === existing.id ? { ...account, verifier } : account);
        await writeMockAuth({ ...state, accounts });
      }

      pendingPasswordResets.delete(normalized);
      return { ok: true, data: undefined };
    });
  },

  resendOtp(email: string, purpose: OtpPurpose): AuthResult<void> {
    const normalized = normalizeEmail(email);
    if (purpose === "registration") {
      const pending = pendingRegistrations.get(normalized);
      if (!pending) {
        return { ok: false, error: "No pending registration found for this email." };
      }
      pending.expiresAt = Date.now() + OTP_TTL_MS;
      return { ok: true, data: undefined };
    }

    const pendingReset = pendingPasswordResets.get(normalized);
    if (!pendingReset) {
      return { ok: false, error: "No active password reset request found for this email." };
    }
    pendingReset.expiresAt = Date.now() + OTP_TTL_MS;
    pendingReset.verified = false;
    return { ok: true, data: undefined };
  },

  clearPendingRegistration(email?: string): void {
    if (email) {
      pendingRegistrations.delete(normalizeEmail(email));
    }
  },

  async updateProfile(userId: string, { name }: { name: string }): Promise<AuthResult<AuthUser>> {
    const nameError = validateNameField(name);
    if (nameError) return { ok: false, error: nameError };

    const trimmedName = name.trim();
    return withStorage(async (state) => {
      const existing = state.accounts.find((account) => account.id === userId);
      if (!existing) {
        return { ok: false, error: "Account not found. Please sign in again." };
      }
      const updated: MockAccountRecord = { ...existing, name: trimmedName };
      const accounts = state.accounts.map((account) => (account.id === userId ? updated : account));
      await writeMockAuth({ ...state, accounts });
      return { ok: true, data: toPublicUser(updated) };
    });
  },

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<AuthResult<void>> {
    if (!currentPassword) return { ok: false, error: "Current password is required." };
    const passwordError = validatePasswordField(newPassword);
    if (passwordError) return { ok: false, error: passwordError };
    if (currentPassword === newPassword) {
      return { ok: false, error: "New password must be different from your current password." };
    }

    return withStorage(async (state) => {
      const existing = state.accounts.find((account) => account.id === userId);
      if (!existing) {
        return { ok: false, error: "Account not found. Please sign in again." };
      }
      if (!(await matchesPassword(currentPassword, existing))) {
        return { ok: false, error: "Current password is incorrect." };
      }
      const verifier = await createPasswordVerifier(newPassword);
      const accounts = state.accounts.map((account) => (account.id === userId ? { ...account, verifier } : account));
      await writeMockAuth({ ...state, accounts });
      return { ok: true, data: undefined };
    });
  },

  logout(): Promise<AuthResult<void>> {
    return withStorage(async (state) => {
      await writeMockAuth({ ...state, sessionUserId: null });
      pendingRegistrations.clear();
      pendingPasswordResets.clear();
      return { ok: true, data: undefined };
    });
  },
};
