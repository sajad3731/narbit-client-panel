"use client";

/**
 * Sign-up OTP Session Storage
 * Manages temporary OTP data in session storage for sign-up flow
 */

import type { UtmParams } from "./flow-utils";

export interface SignupOtpData {
  phoneNumber: string;
  nonceCode: string;
  expiredAt: number; // Unix timestamp in milliseconds
  referralCode?: string;
  /** Stored for register API call after OTP verification */
  password?: string;
  /** UTM attribution params captured from the signup URL */
  utm?: UtmParams;
}

const STORAGE_KEY = "narbit_signup_otp_data";

/**
 * Save sign-up OTP data to session storage
 */
export function saveSignupOtpData(data: SignupOtpData): boolean {
  if (typeof window === "undefined") return false;

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("[SignupOtpStorage] Failed to save data:", error);
    return false;
  }
}

/**
 * Get sign-up OTP data from session storage
 */
export function getSignupOtpData(): SignupOtpData | null {
  if (typeof window === "undefined") return null;

  try {
    const data = sessionStorage.getItem(STORAGE_KEY);
    if (!data) return null;

    const parsed = JSON.parse(data) as SignupOtpData;

    return parsed;
  } catch (error) {
    console.error("[SignupOtpStorage] Failed to get data:", error);
    return null;
  }
}

/**
 * Clear sign-up OTP data from session storage
 */
export function clearSignupOtpData(): void {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("[SignupOtpStorage] Failed to clear data:", error);
  }
}

/**
 * Check if OTP data exists and is valid
 */
export function hasValidSignupOtpData(): boolean {
  const data = getSignupOtpData();
  return data !== null && data.expiredAt > Date.now();
}

/**
 * Calculate remaining seconds until expiry
 */
export function getRemainingSeconds(): number {
  const data = getSignupOtpData();
  if (!data || !data.expiredAt) return 0;

  const remaining = Math.floor((data.expiredAt - Date.now()) / 1000);
  return Math.max(0, remaining);
}

/**
 * Check if OTP is expired
 */
export function isOtpExpired(): boolean {
  const data = getSignupOtpData();
  if (!data || !data.expiredAt) return true;

  return Date.now() >= data.expiredAt;
}
