"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OTP_RESEND_SECONDS = exports.OTP_LENGTH = exports.MIN_PASSWORD_LENGTH = void 0;
exports.normalizeEmail = normalizeEmail;
exports.isValidEmail = isValidEmail;
exports.validateEmailField = validateEmailField;
exports.validateNameField = validateNameField;
exports.validatePasswordField = validatePasswordField;
exports.validateConfirmPassword = validateConfirmPassword;
exports.evaluatePasswordStrength = evaluatePasswordStrength;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
exports.MIN_PASSWORD_LENGTH = 8;
exports.OTP_LENGTH = 6;
exports.OTP_RESEND_SECONDS = 30;
function normalizeEmail(email) {
    return email.trim().toLowerCase();
}
function isValidEmail(email) {
    return EMAIL_REGEX.test(email.trim());
}
function validateEmailField(email) {
    if (!email.trim())
        return "Email address is required.";
    if (!isValidEmail(email))
        return "Please enter a valid email address.";
    return undefined;
}
function validateNameField(name) {
    if (!name.trim())
        return "Full name is required.";
    if (name.trim().length < 2)
        return "Full name must be at least 2 characters.";
    return undefined;
}
function validatePasswordField(password, minLength = exports.MIN_PASSWORD_LENGTH) {
    if (!password)
        return "Password is required.";
    if (password.length < minLength) {
        return `Password must be at least ${minLength} characters.`;
    }
    return undefined;
}
function validateConfirmPassword(password, confirmPassword) {
    if (!confirmPassword)
        return "Please confirm your password.";
    if (password !== confirmPassword)
        return "Passwords do not match.";
    return undefined;
}
function evaluatePasswordStrength(password) {
    const hasMinLength = password.length >= exports.MIN_PASSWORD_LENGTH;
    const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
    const hasNumberOrSymbol = /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
    if (!password) {
        return { score: 0, label: "Too short", hasMinLength, hasMixedCase, hasNumberOrSymbol };
    }
    if (!hasMinLength) {
        return { score: 1, label: "Too short", hasMinLength, hasMixedCase, hasNumberOrSymbol };
    }
    let score = 2;
    if (hasMixedCase && hasNumberOrSymbol) {
        score = 4;
    }
    else if (hasMixedCase || hasNumberOrSymbol) {
        score = 3;
    }
    const labels = {
        1: "Weak",
        2: "Fair",
        3: "Good",
        4: "Strong",
    };
    return {
        score,
        label: labels[score],
        hasMinLength,
        hasMixedCase,
        hasNumberOrSymbol,
    };
}
