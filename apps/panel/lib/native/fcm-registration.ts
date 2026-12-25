"use client";

/**
 * FCM push-token registration from the web side of the app shell.
 *
 * In legacy auth mode the RN shell scrapes the access token out of the page
 * and registers its FCM token natively. Cookie auth makes the token HttpOnly,
 * so the panel registers instead: the shell already writes the push token into
 * its `app_cookies` device cookie, and the call goes through the BFF like any
 * other authenticated request. No token ever leaves the cookie jar.
 */

import type { CustomFetchOptions } from "@narbit/data";
import {
  apiRouterTypeNOTIFICATIONRegisterFcmToken,
  apiRouterTypeNOTIFICATIONUnregisterFcmToken,
} from "@narbit/data/fetchers/notification";
import { DevicePlatformType } from "@narbit/data/model";
import { readClientCookie } from "@/lib/bff/auth-mode";

/** Device cookie written by the shell (`Narbit-App` `buildDeviceCookieScript`). */
const DEVICE_COOKIE = "app_cookies";
/** `${userUuid}:${token}` last registered on this device, to skip repeats. */
const REGISTERED_KEY = "narbit_fcm_registered";
const UNREGISTER_TIMEOUT_MS = 3000;

type ShellPushToken = { token: string; platform: DevicePlatformType };

function readShellPushToken(): ShellPushToken | null {
  const raw = readClientCookie(DEVICE_COOKIE);
  if (!raw) return null;
  try {
    const device = JSON.parse(raw) as {
      push_token?: unknown;
      os_platform?: unknown;
    };
    if (typeof device.push_token !== "string" || !device.push_token) {
      return null;
    }
    const os = String(device.os_platform ?? "").toLowerCase();
    if (os !== "android" && os !== "ios") return null;
    return {
      token: device.push_token,
      platform:
        os === "ios" ? DevicePlatformType.IOS : DevicePlatformType.ANDROID,
    };
  } catch {
    return null;
  }
}

function readRegistered(): string | null {
  try {
    return localStorage.getItem(REGISTERED_KEY);
  } catch {
    return null;
  }
}

function writeRegistered(value: string | null): void {
  try {
    if (value) localStorage.setItem(REGISTERED_KEY, value);
    else localStorage.removeItem(REGISTERED_KEY);
  } catch {
    // Storage unavailable: worst case the token is registered again.
  }
}

/**
 * Register the shell's current FCM token for `userUuid` unless this exact pair
 * is already registered. Never throws.
 */
export async function syncFcmRegistration(userUuid: string): Promise<void> {
  const push = readShellPushToken();
  if (!push) return;
  const key = `${userUuid}:${push.token}`;
  if (readRegistered() === key) return;

  const options: CustomFetchOptions = { skipUnauthorizedHandler: true };
  try {
    await apiRouterTypeNOTIFICATIONRegisterFcmToken(
      userUuid,
      { token: push.token, platform: push.platform },
      options
    );
    writeRegistered(key);
  } catch {
    // Retried on the next poll / visibility change.
  }
}

/**
 * Remove this device's FCM token from the backend. Call while the session
 * still exists — before the logout route clears the cookies. Bounded and
 * best-effort; never throws.
 */
export async function unregisterFcmToken(): Promise<void> {
  const registered = readRegistered();
  if (!registered) return;
  writeRegistered(null);

  const separator = registered.indexOf(":");
  const userUuid = registered.slice(0, separator);
  const token = registered.slice(separator + 1);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UNREGISTER_TIMEOUT_MS);
  const options: CustomFetchOptions = {
    skipUnauthorizedHandler: true,
    signal: controller.signal,
  };
  try {
    await apiRouterTypeNOTIFICATIONUnregisterFcmToken(
      userUuid,
      { token },
      options
    );
  } catch {
    // Best effort; the backend prunes tokens FCM reports as dead.
  } finally {
    clearTimeout(timer);
  }
}
