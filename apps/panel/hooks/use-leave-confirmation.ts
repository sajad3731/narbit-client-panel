"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isBackTrapSkipped, useBeforeBack } from "@/lib/back-stack";

type UseLeaveConfirmationOptions = {
  /**
   * Where confirm ("انصراف") navigates. A function is resolved at leave time,
   * so it can read navigation state as it is then. Default: dashboard.
   */
  exitHref?: string | (() => string);
  /** When false, the trap is idle (e.g. result pages). */
  enabled?: boolean;
};

function resolveExitHref(exitHref: string | (() => string)): string {
  return typeof exitHref === "function" ? exitHref() : exitHref;
}

/**
 * Intercepts browser Back (`popstate`) and the in-app back button (via a
 * back-stack guard), and exposes `requestLeave` for in-UI cancel actions.
 * Shows a confirm gate instead of navigating away.
 */
export function useLeaveConfirmation({
  exitHref = "/",
  enabled = true,
}: UseLeaveConfirmationOptions = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const allowExitRef = useRef(false);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  // Auto-skip redirects (onboarding + completed postal/serial steps) use hard or
  // soft navigation that fights the history sentinel and leave the UI stuck on
  // a loading spinner. "لغو فرایند" still uses requestLeave.
  const skipHistoryTrap = isBackTrapSkipped(pathname ?? "");

  useEffect(() => {
    if (!enabled || skipHistoryTrap) return;

    allowExitRef.current = false;
    // Sentinel so the first Back hits our handler instead of leaving the flow.
    window.history.pushState({ __leaveGuard: true }, "", window.location.href);

    const onPopState = () => {
      if (allowExitRef.current || !enabledRef.current) return;
      window.history.pushState(
        { __leaveGuard: true },
        "",
        window.location.href
      );
      setIsOpen(true);
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [enabled, pathname, skipHistoryTrap]);

  // In-app back button: same gate as browser Back.
  useBeforeBack(() => {
    setIsOpen(true);
    return false;
  }, enabled && !skipHistoryTrap);

  const requestLeave = useCallback(() => {
    if (!enabledRef.current) {
      allowExitRef.current = true;
      router.replace(resolveExitHref(exitHref));
      return;
    }
    setIsOpen(true);
  }, [exitHref, router]);

  const confirmLeave = useCallback(() => {
    allowExitRef.current = true;
    setIsOpen(false);
    router.replace(resolveExitHref(exitHref));
  }, [exitHref, router]);

  const cancelLeave = useCallback(() => {
    setIsOpen(false);
  }, []);

  return {
    isOpen,
    setIsOpen,
    requestLeave,
    confirmLeave,
    cancelLeave,
  };
}
