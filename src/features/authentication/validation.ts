const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD_LENGTH = 8;
export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 30;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function validateEmailField(email: string): string | undefined {
  if (!email.trim()) return "Email address is required.";
  if (!isValidEmail(email)) return "Please enter a valid email address.";
  return undefined;
}

export function validateNameField(name: string): string | undefined {
  if (!name.trim()) return "Full name is required.";
  if (name.trim().length < 2) return "Full name must be at least 2 characters.";
  return undefined;
}

export function validatePasswordField(password: string, minLength = MIN_PASSWORD_LENGTH): string | undefined {
  if (!password) return "Password is required.";
  if (password.length < minLength) {
    return `Password must be at least ${minLength} characters.`;
  }
  return undefined;
}

export function validateConfirmPassword(password: string, confirmPassword: string): string | undefined {
  if (!confirmPassword) return "Please confirm your password.";
  if (password !== confirmPassword) return "Passwords do not match.";
  return undefined;
}

export type PasswordStrength = {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Too short" | "Weak" | "Fair" | "Good" | "Strong";
  hasMinLength: boolean;
  hasMixedCase: boolean;
  hasNumberOrSymbol: boolean;
};

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const hasMinLength = password.length >= MIN_PASSWORD_LENGTH;
  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumberOrSymbol = /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);

  if (!password) {
    return { score: 0, label: "Too short", hasMinLength, hasMixedCase, hasNumberOrSymbol };
  }
  if (!hasMinLength) {
    return { score: 1, label: "Too short", hasMinLength, hasMixedCase, hasNumberOrSymbol };
  }

  let score: 1 | 2 | 3 | 4 = 2;
  if (hasMixedCase && hasNumberOrSymbol) {
    score = 4;
  } else if (hasMixedCase || hasNumberOrSymbol) {
    score = 3;
  }

  const labels: Record<1 | 2 | 3 | 4, PasswordStrength["label"]> = {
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
