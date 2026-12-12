export type AuthUser = {
  id: string;
  name: string;
  email: string;
  verified: boolean;
};

export type OtpPurpose = "registration" | "password_reset";

export type PendingRegistration = {
  name: string;
  email: string;
};

export type PendingPasswordReset = {
  email: string;
  otpVerified: boolean;
};

export type AuthResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };
