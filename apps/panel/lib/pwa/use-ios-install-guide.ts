"use client";

import { useSyncExternalStore } from "react";
import {
  markIosInstallGuideSeen,
  shouldShowIosInstallGuide,
} from "./ios-install-guide";

/**
 * Decided once per page load, then latched.
 *
 * Re-reading `shouldShowIosInstallGuide` on every render would close the guide
 * the moment its seen flag is written, which forced the flag to be written
 * late (on dismiss or `pagehide`) — and iOS Safari routinely skips `pagehide`
 * when the visitor switches apps or swipes the tab away, so the guide came back
 * on the next visit. Latching lets the flag be written as soon as it shows.
 *
 * Module scope (not component state) also survives remounts: `GuestGuard`
 * swaps its children for a spinner while auth loads, and a remount must not
 * re-open a guide that was already dismissed.
 */
let isOpen: boolean | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): boolean {
  if (isOpen === null) isOpen = shouldShowIosInstallGuide();
  return isOpen;
}

function getServerSnapshot() {
  return false;
}

/** Close the guide for the rest of this page load and never show it again. */
export function dismissIosInstallGuide(): void {
  markIosInstallGuideSeen();
  if (isOpen === false) return;
  isOpen = false;
  listeners.forEach((listener) => listener());
}

/**
 * Whether the iOS add-to-home-screen guide should open.
 *
 * `useSyncExternalStore` rather than an effect: the panel lints against
 * `setState` inside effects, and this gives a server snapshot of `false` (so
 * the modal is closed in the prerendered HTML and never flashes for the
 * desktop/Android majority) that flips to the real answer on hydration.
 * Returns a boolean, so React's snapshot identity check is satisfied.
 */
export function useIosInstallGuide(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
