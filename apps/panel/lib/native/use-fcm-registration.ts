"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth";
import { isCookieAuthMode } from "@/lib/bff/auth-mode";
import { syncFcmRegistration } from "./fcm-registration";
import { isNativeApp } from "./native-app";

/** The shell re-injects its device cookie once FCM hands it a token; poll for that. */
const POLL_INTERVAL_MS = 30_000;

/** Keep the shell's FCM token registered for the signed-in user (cookie mode, app only). */
export function useFcmRegistration(): void {
  const userUuid = useAuthStore((s) => (s.isAuthenticated ? s.user?.id : null));

  useEffect(() => {
    if (!userUuid || !isCookieAuthMode() || !isNativeApp()) return;

    const sync = () => void syncFcmRegistration(userUuid);
    const onVisibility = () => {
      if (document.visibilityState === "visible") sync();
    };

    sync();
    const interval = window.setInterval(sync, POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [userUuid]);
}
