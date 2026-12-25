"use client";

import { useSyncExternalStore } from "react";
import { markPasskeyNudgeSeen, shouldShowPasskeyNudge } from "./nudge";

/**
 * Latches on the first `true`, like `lib/pwa/use-ios-install-guide.ts`: the
 * seen flag is written the moment the nudge opens, and re-reading storage on
 * every render would close it again. Unlike the iOS guide it keeps re-reading
 * while `false`: this component mounts in the root providers, so it first
 * renders on /signin before the pending flag exists, and sign-in navigates
 * client-side without a reload. Module scope survives the remounts that
 * `AuthGuard` causes while auth settles.
 */
let isPending: boolean | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): boolean {
  if (isPending !== null) return isPending;
  if (!shouldShowPasskeyNudge()) return false;
  isPending = true;
  return true;
}

function getServerSnapshot() {
  return false;
}

/** Close the nudge for this page load and never show it again on this browser. */
export function dismissPasskeyNudge(): void {
  markPasskeyNudgeSeen();
  if (isPending === false) return;
  isPending = false;
  listeners.forEach((listener) => listener());
}

/**
 * Whether a password sign-in in this tab is still waiting for the nudge.
 * The component adds the user-level gates on top (see `PasskeyNudge`).
 */
export function usePasskeyNudge(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
