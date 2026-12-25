"use client";

/**
 * Forgot-password flow session storage
 * - OTP data for request step (phone, nonce, expiry)
 * - New-password step persistence (so refresh keeps user in "new password" state)
 */

export interface ForgotPasswordOtpData {
  phoneNumber: string;
  nonceCode: string;
  expiredAt: number;
}

export interface ForgotPasswordNewPasswordData {
  phoneNumber: string;
  nonceCode: string;
  totpCode: string;
  signature: string;
  signatureExpiredAt: number;
}

const OTP_STORAGE_KEY = "narbit_forgot_password_otp";
const NEW_PASSWORD_STEP_KEY = "narbit_forgot_password_new_password";

// --- OTP (request step) ---

export function saveForgotPasswordOtpData(
  data: ForgotPasswordOtpData
): boolean {
  if (typeof window === "undefined") return false;
  try {
    sessionStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function getForgotPasswordOtpData(): ForgotPasswordOtpData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(OTP_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as ForgotPasswordOtpData;
    if (data.expiredAt && Date.now() > data.expiredAt) {
      sessionStorage.removeItem(OTP_STORAGE_KEY);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function clearForgotPasswordOtpData(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(OTP_STORAGE_KEY);
  } catch {}
}

export function isForgotPasswordOtpExpired(): boolean {
  const data = getForgotPasswordOtpData();
  return !data || !data.expiredAt || Date.now() >= data.expiredAt;
}

// --- New password step (after OTP verified) ---

export function setForgotPasswordNewPasswordStep(
  data: ForgotPasswordNewPasswordData
): boolean {
  if (typeof window === "undefined") return false;
  try {
    sessionStorage.setItem(NEW_PASSWORD_STEP_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function getForgotPasswordNewPasswordStep(): ForgotPasswordNewPasswordData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(NEW_PASSWORD_STEP_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ForgotPasswordNewPasswordData;
  } catch {
    return null;
  }
}

export function clearForgotPasswordNewPasswordStep(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(NEW_PASSWORD_STEP_KEY);
  } catch {}
}

export function getForgotPasswordSignatureRemainingSeconds(): number {
  const data = getForgotPasswordNewPasswordStep();
  if (!data?.signatureExpiredAt) return 0;
  return Math.max(0, Math.floor((data.signatureExpiredAt - Date.now()) / 1000));
}

export function isForgotPasswordSignatureExpired(): boolean {
  const data = getForgotPasswordNewPasswordStep();
  if (!data) return true;
  if (!data.signatureExpiredAt) return false;
  return Date.now() >= data.signatureExpiredAt;
}

/** Clear all forgot-password data (OTP + new-password step) */
export function clearAllForgotPasswordData(): void {
  clearForgotPasswordOtpData();
  clearForgotPasswordNewPasswordStep();
}
