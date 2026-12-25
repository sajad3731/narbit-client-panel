"use client";

/**
 * Mobile Bridge Client
 * Handles communication between Panel (web) and React Native app
 *
 * When running inside the mobile app WebView, this module uses the
 * NarbitBridge injected by React Native to securely store/retrieve tokens.
 * When running in a regular browser, it falls back to localStorage.
 *
 * In cookie auth mode (`isCookieAuthMode()`) the panel server keeps the tokens
 * in HttpOnly cookies, so this module stores nothing: writes and clears only
 * wipe whatever a legacy-mode session left behind, and reads return null.
 */

import { syncSessionCookies } from "./sync-session-cookies";
import { isNativeApp } from "@/lib/native/native-app";
import { isCookieAuthMode, readClientCookie } from "@/lib/bff/auth-mode";
import { BFF_COOKIE } from "@/lib/bff/cookie-names";

/**
 * Token pair type for authentication
 */
export interface TokenPair {
  userUuid: string;
  accessToken: string;
  refreshToken: string;
  expiresAt?: number;
}

/**
 * Check if the app is running inside the mobile WebView.
 *
 * Delegates to `lib/native` so every caller sees the same answer; that module
 * also accepts the `NargoldBridge` / `ReactNativeWebView` globals, which older
 * shells inject without the `isNarbitMobileApp` marker.
 */
export function isMobileApp(): boolean {
  return isNativeApp();
}

/**
 * Get the NarbitBridge object if available
 */
function getBridge(): NarbitBridge | null {
  if (typeof window === "undefined") return null;
  return (
    (window as unknown as { NarbitBridge?: NarbitBridge }).NarbitBridge ?? null
  );
}

/**
 * NarbitBridge interface (injected by React Native)
 */
interface NarbitBridge {
  postMessage: (type: string, payload?: unknown) => void;
  request: <T>(type: string, payload?: unknown) => Promise<T>;
}

/**
 * Token storage keys for web fallback
 */
const STORAGE_KEYS = {
  USER_UUID: "narbit_user_uuid",
  ACCESS_TOKEN: "narbit_access_token",
  REFRESH_TOKEN: "narbit_refresh_token",
  EXPIRES_AT: "narbit_token_expires_at",
};

export function getStoredUserUuid(): string | null {
  if (isCookieAuthMode()) return readClientCookie(BFF_COOKIE.USER_UUID);
  if (typeof localStorage !== "undefined") {
    return localStorage.getItem(STORAGE_KEYS.USER_UUID) ?? null;
  }
  return null;
}

/**
 * Remove tokens a legacy-mode session stored in localStorage and the readable
 * cookies, after the deployment switched to cookie auth.
 */
export function wipeLegacyTokenStorage(): void {
  try {
    for (const key of Object.values(STORAGE_KEYS)) localStorage.removeItem(key);
  } catch {
    // Storage unavailable (private mode): nothing to wipe.
  }
  syncSessionCookies(null);
}

/**
 * Mobile Bridge Client class
 * Provides a unified API for token management across platforms
 */
class MobileBridgeClient {
  private initialized = false;
  private mobileReadyPromise: Promise<void> | null = null;

  /**
   * Wait for the mobile bridge to be ready
   * Resolves immediately if not in mobile app
   */
  async waitForBridge(): Promise<void> {
    if (typeof window === "undefined") return;

    // If already initialized or not in mobile context, resolve immediately
    if (this.initialized || !isMobileApp()) {
      this.initialized = true;
      return;
    }

    // Wait for bridge ready event if not already waiting
    if (!this.mobileReadyPromise) {
      this.mobileReadyPromise = new Promise((resolve) => {
        // Check if bridge is already available
        if (getBridge()) {
          this.initialized = true;
          resolve();
          return;
        }

        // Otherwise wait for the ready event
        const handler = () => {
          this.initialized = true;
          window.removeEventListener("narbit-mobile-ready", handler);
          resolve();
        };

        window.addEventListener("narbit-mobile-ready", handler);

        // Timeout after 5 seconds
        setTimeout(() => {
          window.removeEventListener("narbit-mobile-ready", handler);
          this.initialized = true;
          resolve();
        }, 5000);
      });
    }

    return this.mobileReadyPromise;
  }

  /**
   * Store tokens
   * Uses native storage in mobile, localStorage in web
   */
  async storeTokens(tokens: TokenPair): Promise<boolean> {
    if (isCookieAuthMode()) {
      wipeLegacyTokenStorage();
      return true;
    }
    await this.waitForBridge();

    if (isMobileApp()) {
      const bridge = getBridge();
      if (bridge) {
        try {
          bridge.postMessage("AUTH_STORE_TOKENS", {
            userUuid: tokens.userUuid,
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            expiresAt: tokens.expiresAt,
          });

          // Wait for confirmation (with timeout)
          return new Promise((resolve) => {
            const handler = (event: CustomEvent) => {
              const message = event.detail;
              if (message.type === "AUTH_TOKENS_STORED") {
                window.removeEventListener(
                  "narbit-auth-response",
                  handler as EventListener
                );
                if (message.success) {
                  syncSessionCookies(tokens);
                }
                resolve(message.success ?? false);
              }
            };

            window.addEventListener(
              "narbit-auth-response",
              handler as EventListener
            );

            // Timeout after 5 seconds
            setTimeout(() => {
              window.removeEventListener(
                "narbit-auth-response",
                handler as EventListener
              );
              resolve(false);
            }, 5000);
          });
        } catch (error) {
          console.error("[MobileBridge] Failed to store tokens:", error);
          return false;
        }
      }
    }

    // Fallback to localStorage for web
    try {
      localStorage.setItem(STORAGE_KEYS.USER_UUID, tokens.userUuid);
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.accessToken);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken);
      if (tokens.expiresAt) {
        localStorage.setItem(
          STORAGE_KEYS.EXPIRES_AT,
          tokens.expiresAt.toString()
        );
      }
      syncSessionCookies(tokens);
      return true;
    } catch (error) {
      console.error(
        "[MobileBridge] Failed to store tokens in localStorage:",
        error
      );
      return false;
    }
  }

  /**
   * Retrieve tokens
   * Uses native storage in mobile, localStorage in web
   */
  async getTokens(): Promise<TokenPair | null> {
    if (isCookieAuthMode()) return null;
    await this.waitForBridge();

    if (isMobileApp()) {
      const bridge = getBridge();
      if (bridge) {
        try {
          const response = await bridge.request<{ tokens: TokenPair | null }>(
            "AUTH_GET_TOKENS"
          );
          if (response.tokens) {
            syncSessionCookies(response.tokens);
          }
          return response.tokens;
        } catch (error) {
          console.error("[MobileBridge] Failed to get tokens:", error);
          return null;
        }
      }
    }

    // Fallback to localStorage for web
    try {
      const userUuid = localStorage.getItem(STORAGE_KEYS.USER_UUID);
      const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      const expiresAtStr = localStorage.getItem(STORAGE_KEYS.EXPIRES_AT);

      if (!accessToken || !refreshToken || !userUuid) {
        return null;
      }

      const tokens: TokenPair = {
        userUuid,
        accessToken,
        refreshToken,
        expiresAt: expiresAtStr ? parseInt(expiresAtStr, 10) : undefined,
      };
      // Keep RSC-readable cookies in sync for existing sessions.
      syncSessionCookies(tokens);
      return tokens;
    } catch (error) {
      console.error(
        "[MobileBridge] Failed to get tokens from localStorage:",
        error
      );
      return null;
    }
  }

  /**
   * Clear tokens (logout)
   * Uses native storage in mobile, localStorage in web
   */
  async clearTokens(): Promise<boolean> {
    if (isCookieAuthMode()) {
      wipeLegacyTokenStorage();
      return true;
    }
    await this.waitForBridge();

    if (isMobileApp()) {
      const bridge = getBridge();
      if (bridge) {
        try {
          bridge.postMessage("AUTH_CLEAR_TOKENS");

          // Wait for confirmation
          return new Promise((resolve) => {
            const handler = (event: CustomEvent) => {
              const message = event.detail;
              if (message.type === "AUTH_TOKENS_CLEARED") {
                window.removeEventListener(
                  "narbit-auth-response",
                  handler as EventListener
                );
                if (message.success) {
                  syncSessionCookies(null);
                }
                resolve(message.success ?? false);
              }
            };

            window.addEventListener(
              "narbit-auth-response",
              handler as EventListener
            );

            setTimeout(() => {
              window.removeEventListener(
                "narbit-auth-response",
                handler as EventListener
              );
              resolve(false);
            }, 5000);
          });
        } catch (error) {
          console.error("[MobileBridge] Failed to clear tokens:", error);
          return false;
        }
      }
    }

    // Fallback to localStorage for web
    try {
      localStorage.removeItem(STORAGE_KEYS.USER_UUID);
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.EXPIRES_AT);
      syncSessionCookies(null);
      return true;
    } catch (error) {
      console.error(
        "[MobileBridge] Failed to clear tokens from localStorage:",
        error
      );
      return false;
    }
  }

  /**
   * Check if tokens exist and are valid
   */
  async hasValidTokens(): Promise<boolean> {
    const tokens = await this.getTokens();
    if (!tokens) return false;

    // Check expiry if available
    if (tokens.expiresAt) {
      const buffer = 30 * 1000; // 30 second buffer
      return Date.now() < tokens.expiresAt - buffer;
    }

    return true;
  }
}

// Export singleton instance
export const mobileBridge = new MobileBridgeClient();
