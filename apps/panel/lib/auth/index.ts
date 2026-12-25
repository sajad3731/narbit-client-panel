/**
 * Auth Module Exports
 * Re-exports all auth-related functionality
 */

// Store
export { useAuthStore } from "./auth-store";
export type { AuthStep } from "./auth-store";

// Types
export type { TokenPair } from "./mobile-bridge";

// Mobile bridge
export { mobileBridge, isMobileApp } from "./mobile-bridge";

// Sign-up OTP storage
export {
  saveSignupOtpData,
  getSignupOtpData,
  clearSignupOtpData,
  hasValidSignupOtpData,
  getRemainingSeconds,
  isOtpExpired,
} from "./signup-otp-storage";
export type { SignupOtpData } from "./signup-otp-storage";
