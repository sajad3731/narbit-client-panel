"use client";

import { getNativeBridge, isNativeApp } from "@/lib/native/native-app";

/**
 * Open an https link outside the app: a new tab on the web, the system
 * browser inside the app WebView (`NargoldBridge.redirectUrl`), where
 * `window.open` would either do nothing or load the page inside the shell.
 * Shells without `redirectUrl` fall back to `window.open`.
 */
export function openExternalLink(url: string): void {
  if (isNativeApp()) {
    const redirect = getNativeBridge()?.redirectUrl;
    if (redirect) {
      void redirect(url).catch(() => {
        window.open(url, "_blank", "noopener,noreferrer");
      });
      return;
    }
  }
  window.open(url, "_blank", "noopener,noreferrer");
}
