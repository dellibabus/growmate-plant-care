"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockAuthService = exports.DEV_AUTH_OTP = void 0;
const validation_1 = require("@/features/authentication/validation");
/**
 * Development-only OTP code for local mock verification flows.
 * Never treat this constant as production security.
 */
exports.DEV_AUTH_OTP = "230703";
const OTP_TTL_MS = 10 * 60 * 1000;
const accounts = new Map();
const pendingRegistrations = new Map();
const pendingPasswordResets = new Map();
let activeUser = null;
let idCounter = 1;
function nextUserId() {
    idCounter += 1;
    return `user_${idCounter}`;
}
function toPublicUser(record) {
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
exports.mockAuthService = {
    register({ name, email, password }) {
        const nameError = (0, validation_1.validateNameField)(name);
        if (nameError)
            return { ok: false, error: nameError };
        const emailError = (0, validation_1.validateEmailField)(email);
        if (emailError)
            return { ok: false, error: emailError };
        const passwordError = (0, validation_1.validatePasswordField)(password);
        if (passwordError)
            return { ok: false, error: passwordError };
        const normalized = (0, validation_1.normalizeEmail)(email);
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
            otp: exports.DEV_AUTH_OTP,
            expiresAt: Date.now() + OTP_TTL_MS,
        });
        return { ok: true, data: { name: trimmedName, email: normalized } };
    },
    verifyRegistrationOtp(email, otp) {
        const normalized = (0, validation_1.normalizeEmail)(email);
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
        const newAccount = {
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
    login(email, password) {
        const emailError = (0, validation_1.validateEmailField)(email);
        if (emailError)
            return { ok: false, error: emailError };
        if (!password) {
            return { ok: false, error: "Password is required." };
        }
        const normalized = (0, validation_1.normalizeEmail)(email);
        const record = accounts.get(normalized);
        if (!record || !record.verified || record.password !== password) {
            return { ok: false, error: "Invalid email or password." };
        }
        const user = toPublicUser(record);
        activeUser = user;
        return { ok: true, data: user };
    },
    requestPasswordReset(email) {
        const emailError = (0, validation_1.validateEmailField)(email);
        if (emailError)
            return { ok: false, error: emailError };
        const normalized = (0, validation_1.normalizeEmail)(email);
        pendingPasswordResets.set(normalized, {
            email: normalized,
            purpose: "password_reset",
            otp: exports.DEV_AUTH_OTP,
            verified: false,
            expiresAt: Date.now() + OTP_TTL_MS,
        });
        // Always return a neutral success result without revealing account existence.
        return { ok: true, data: { email: normalized } };
    },
    verifyPasswordResetOtp(email, otp) {
        const normalized = (0, validation_1.normalizeEmail)(email);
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
    resetPassword(email, newPassword) {
        const passwordError = (0, validation_1.validatePasswordField)(newPassword);
        if (passwordError)
            return { ok: false, error: passwordError };
        const normalized = (0, validation_1.normalizeEmail)(email);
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
    resendOtp(email, purpose) {
        const normalized = (0, validation_1.normalizeEmail)(email);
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
    clearPendingRegistration(email) {
        if (email) {
            pendingRegistrations.delete((0, validation_1.normalizeEmail)(email));
        }
    },
    logout() {
        activeUser = null;
    },
    getCurrentUser() {
        return activeUser;
    },
};
