"use client";

/**
 * Auth Store
 * Zustand store for managing authentication state in the Panel
 *
 * This store handles:
 * - Authentication state (isAuthenticated, isLoading)
 * - Initialization from localStorage access_token (via mobileBridge)
 * - User information
 * - OTP flow state (phone number, countdown timers)
 */

import { create } from "zustand";
import type { CustomFetchOptions } from "@narbit/data";
import { apiRouterTypeAUTHENTICATIONLogout } from "@narbit/data/fetchers/authentication";
import {
  getStoredUserUuid,
  mobileBridge,
  wipeLegacyTokenStorage,
} from "./mobile-bridge";
import { isCookieAuthMode } from "@/lib/bff/auth-mode";
import { unregisterFcmToken } from "@/lib/native/fcm-registration";

/**
 * Upper bound for the logout side work: reading the tokens to revoke, and the
 * backend revoke call itself. Neither may hold up the local logout for longer.
 */
const LOGOUT_TIMEOUT_MS = 3000;

/**
 * Best-effort server-side logout, so the access/refresh tokens stop working
 * even if a copy of them leaked before the user logged out.
 *
 * The bearer is passed explicitly because the stored tokens are being cleared,
 * and the global 401 handler is skipped: when logout was itself triggered by a
 * 401 this call 401s too, which must not start another logout/redirect.
 * Errors and timeouts are swallowed; the local logout never depends on them.
 */
async function revokeServerSession(
  userUuid: string,
  accessToken?: string
): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), LOGOUT_TIMEOUT_MS);
  const options: CustomFetchOptions = {
    ...(accessToken !== undefined ? { accessToken } : {}),
    skipUnauthorizedHandler: true,
    signal: controller.signal,
  };
  try {
    await apiRouterTypeAUTHENTICATIONLogout(userUuid, options);
  } catch {
    // Best effort — the session is already cleared locally.
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Snapshot the current tokens, clear them locally, then revoke the session on
 * the backend. The local clear only waits for the token read (microtasks on
 * web, one bridge round-trip in the app); if that read stalls, a fallback
 * clears anyway, and the clear is repeated once the read settles.
 */
async function endSession(): Promise<void> {
  if (isCookieAuthMode()) {
    // The BFF logout route clears the HttpOnly cookies and revokes on the
    // backend; it still answers when the uuid cookie is already gone.
    const userUuid = getStoredUserUuid() ?? "unknown";
    wipeLegacyTokenStorage();
    // Needs the session, so it must finish before the logout route ends it.
    await unregisterFcmToken();
    await revokeServerSession(userUuid);
    return;
  }

  const fallbackClear = setTimeout(
    () => void mobileBridge.clearTokens(),
    LOGOUT_TIMEOUT_MS
  );
  const tokens = await mobileBridge.getTokens().catch(() => null);
  clearTimeout(fallbackClear);
  void mobileBridge.clearTokens();
  if (tokens) await revokeServerSession(tokens.userUuid, tokens.accessToken);
}

/**
 * User information type
 */
interface User {
  id: string;
  phoneNumber: string;
  displayName?: string;
  avatar?: string;
  createdAt: number;
}

/**
 * OTP verification state for UI
 */
type OtpState =
  | "idle"
  | "sending"
  | "sent"
  | "verifying"
  | "verified"
  | "error"
  | "expired"
  | "locked";

/**
 * Auth flow step type
 */
export type AuthStep = "phone" | "otp" | "complete";

/**
 * Auth store state interface
 */
interface AuthState {
  // Authentication status
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;

  // User data
  user: User | null;

  // OTP flow state
  step: AuthStep;
  phoneNumber: string;
  countryCode: string;
  otpState: OtpState;
  error: string | null;

  // Countdown timers (in seconds)
  resendCountdown: number;
  expiryCountdown: number;

  /**
   * Where to send the user once they become authenticated, instead of the
   * default dashboard. Set by flows like sign-up (which wants to land on the
   * verification onboarding) right before completeLogin, and consumed by
   * GuestGuard. Null = use the default (dashboard).
   */
  postAuthRedirect: string | null;
}

/**
 * Auth store actions interface
 */
interface AuthActions {
  // Auth state actions
  setAuthenticated: (value: boolean) => void;
  setLoading: (value: boolean) => void;
  setInitialized: (value: boolean) => void;
  setUser: (user: User | null) => void;

  // OTP flow actions
  setStep: (step: AuthStep) => void;
  setPhoneNumber: (phoneNumber: string) => void;
  setCountryCode: (countryCode: string) => void;
  setOtpState: (state: OtpState) => void;
  setError: (error: string | null) => void;

  // Countdown actions
  setResendCountdown: (seconds: number) => void;
  decrementResendCountdown: () => void;
  setExpiryCountdown: (seconds: number) => void;
  decrementExpiryCountdown: () => void;

  // Post-auth redirect intent
  setPostAuthRedirect: (path: string | null) => void;

  // Composite actions
  startOtpFlow: (phoneNumber: string, countryCode: string) => void;
  completeLogin: (user: User) => void;
  logout: () => void;
  resetFlow: () => void;
  /** Initialize auth state from access_token in localStorage (or native storage in mobile). Call once on app load. */
  initializeAuth: () => Promise<void>;
}

type AuthStore = AuthState & AuthActions;

/**
 * Initial state for the auth store
 */
const initialState: AuthState = {
  isAuthenticated: false,
  isLoading: true,
  isInitialized: false,
  user: null,
  step: "phone",
  phoneNumber: "",
  countryCode: "+98", // Default to Iran
  otpState: "idle",
  error: null,
  resendCountdown: 0,
  expiryCountdown: 0,
  postAuthRedirect: null,
};

/**
 * Create the auth store
 */
export const useAuthStore = create<AuthStore>((set) => ({
  ...initialState,

  // Post-auth redirect intent
  setPostAuthRedirect: (path) => set({ postAuthRedirect: path }),

  // Auth state actions
  setAuthenticated: (value) => set({ isAuthenticated: value }),
  setLoading: (value) => set({ isLoading: value }),
  setInitialized: (value) => set({ isInitialized: value }),
  setUser: (user) => set({ user }),

  // OTP flow actions
  setStep: (step) => set({ step }),
  setPhoneNumber: (phoneNumber) => set({ phoneNumber }),
  setCountryCode: (countryCode) => set({ countryCode }),
  setOtpState: (otpState) => set({ otpState }),
  setError: (error) => set({ error }),

  // Countdown actions
  setResendCountdown: (seconds) => set({ resendCountdown: seconds }),
  decrementResendCountdown: () =>
    set((state) => ({
      resendCountdown: Math.max(0, state.resendCountdown - 1),
    })),
  setExpiryCountdown: (seconds) => set({ expiryCountdown: seconds }),
  decrementExpiryCountdown: () =>
    set((state) => ({
      expiryCountdown: Math.max(0, state.expiryCountdown - 1),
    })),

  // Composite actions
  startOtpFlow: (phoneNumber, countryCode) =>
    set({
      step: "otp",
      phoneNumber,
      countryCode,
      otpState: "sent",
      error: null,
    }),

  completeLogin: (user) =>
    set({
      isAuthenticated: true,
      isLoading: false,
      user,
      step: "complete",
      otpState: "verified",
      error: null,
      resendCountdown: 0,
      expiryCountdown: 0,
    }),

  logout: () => {
    void endSession();
    set({
      ...initialState,
      isLoading: false,
      isInitialized: true,
    });
  },

  initializeAuth: async () => {
    set({ isLoading: true });
    if (isCookieAuthMode()) {
      // Tokens are HttpOnly; the readable uuid cookie lives exactly as long as
      // the server-side session can be renewed.
      wipeLegacyTokenStorage();
      const userUuid = getStoredUserUuid();
      set({
        isAuthenticated: Boolean(userUuid),
        isLoading: false,
        isInitialized: true,
        user: userUuid
          ? { id: userUuid, phoneNumber: "", createdAt: Date.now() }
          : null,
      });
      return;
    }
    try {
      const hasValid = await mobileBridge.hasValidTokens();
      if (hasValid) {
        const tokens = await mobileBridge.getTokens();
        set({
          isAuthenticated: true,
          isLoading: false,
          isInitialized: true,
          user: tokens
            ? {
                id: tokens.userUuid,
                phoneNumber: "",
                createdAt: Date.now(),
              }
            : null,
        });
      } else {
        set({
          isAuthenticated: false,
          user: null,
          isLoading: false,
          isInitialized: true,
        });
      }
    } catch {
      set({
        isAuthenticated: false,
        user: null,
        isLoading: false,
        isInitialized: true,
      });
    }
  },

  resetFlow: () =>
    set({
      step: "phone",
      phoneNumber: "",
      otpState: "idle",
      error: null,
      resendCountdown: 0,
      expiryCountdown: 0,
    }),
}));

// Selectors for common use cases
export const selectIsAuthenticated = (state: AuthStore) =>
  state.isAuthenticated;
export const selectIsLoading = (state: AuthStore) => state.isLoading;
export const selectUser = (state: AuthStore) => state.user;
export const selectAuthStep = (state: AuthStore) => state.step;
export const selectOtpState = (state: AuthStore) => state.otpState;
