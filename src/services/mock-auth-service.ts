import type { AuthResult, AuthUser, OtpPurpose } from "@/features/authentication/types";
import { normalizeEmail, validateEmailField, validateNameField, validatePasswordField } from "@/features/authentication/validation";

/**
 * Development-only OTP code for local mock verification flows.
 * Never treat this constant as production security.
 */
export const DEV_AUTH_OTP = "230703";

const OTP_TTL_MS = 10 * 60 * 1000;

type MockAccountRecord = {
  id: string;
  name: string;
  email: string;
  password: string;
  verified: boolean;
  createdAt: number;
};

type PendingRegistrationRecord = {
  name: string;
  email: string;
  password: string;
  purpose: "registration";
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

const accounts = new Map<string, MockAccountRecord>();
const pendingRegistrations = new Map<string, PendingRegistrationRecord>();
const pendingPasswordResets = new Map<string, PendingPasswordResetRecord>();
let activeUser: AuthUser | null = null;
let idCounter = 1;

function nextUserId(): string {
  idCounter += 1;
  return `user_${idCounter}`;
}

function toPublicUser(record: MockAccountRecord): AuthUser {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    verified: record.verified,
  };
}

// Seed a single verified development account for local sign-in testing.
accounts.set("demo@growmate.app", {
  id: "user_1",
  name: "GrowMate Gardener",
  email: "demo@growmate.app",
  password: "Password123",
  verified: true,
  createdAt: Date.now(),
});

export const mockAuthService = {
  register({ name, email, password }: RegisterInput): AuthResult<{ name: string; email: string }> {
    const nameError = validateNameField(name);
    if (nameError) return { ok: false, error: nameError };

    const emailError = validateEmailField(email);
    if (emailError) return { ok: false, error: emailError };

    const passwordError = validatePasswordField(password);
    if (passwordError) return { ok: false, error: passwordError };

    const normalized = normalizeEmail(email);
    const existing = accounts.get(normalized);
    if (existing?.verified) {
      return { ok: false, error: "An account with this email already exists." };
    }

    const trimmedName = name.trim();
    pendingRegistrations.set(normalized, {
      name: trimmedName,
      email: normalized,
      password,
      purpose: "registration",
      otp: DEV_AUTH_OTP,
      expiresAt: Date.now() + OTP_TTL_MS,
    });

    return { ok: true, data: { name: trimmedName, email: normalized } };
  },

  verifyRegistrationOtp(email: string, otp: string): AuthResult<AuthUser> {
    const normalized = normalizeEmail(email);
    const pending = pendingRegistrations.get(normalized);
    if (!pending || pending.purpose !== "registration") {
      return { ok: false, error: "No pending registration found. Please register again." };
    }

    if (Date.now() > pending.expiresAt) {
      return { ok: false, error: "Verification code expired. Please tap Resend OTP." };
    }

    if (otp.trim() !== pending.otp) {
      return { ok: false, error: "Invalid verification code. Please check and try again." };
    }

    const newAccount: MockAccountRecord = {
      id: nextUserId(),
      name: pending.name,
      email: pending.email,
      password: pending.password,
      verified: true,
      createdAt: Date.now(),
    };

    accounts.set(normalized, newAccount);
    pendingRegistrations.delete(normalized);

    const user = toPublicUser(newAccount);
    activeUser = user;
    return { ok: true, data: user };
  },

  login(email: string, password: string): AuthResult<AuthUser> {
    const emailError = validateEmailField(email);
    if (emailError) return { ok: false, error: emailError };

    if (!password) {
      return { ok: false, error: "Password is required." };
    }

    const normalized = normalizeEmail(email);
    const record = accounts.get(normalized);
    if (!record || !record.verified || record.password !== password) {
      return { ok: false, error: "Invalid email or password." };
    }

    const user = toPublicUser(record);
    activeUser = user;
    return { ok: true, data: user };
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

  resetPassword(email: string, newPassword: string): AuthResult<void> {
    const passwordError = validatePasswordField(newPassword);
    if (passwordError) return { ok: false, error: passwordError };

    const normalized = normalizeEmail(email);
    const pending = pendingPasswordResets.get(normalized);
    if (!pending || !pending.verified || pending.purpose !== "password_reset") {
      return { ok: false, error: "Please verify your reset code before setting a new password." };
    }

    const existing = accounts.get(normalized);
    if (existing && existing.verified) {
      existing.password = newPassword;
    }

    pendingPasswordResets.delete(normalized);
    return { ok: true, data: undefined };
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

  logout(): void {
    activeUser = null;
  },

  getCurrentUser(): AuthUser | null {
    return activeUser;
  },
};
