"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

/**
 * True only after hydration.
 *
 * Every PWA capability check (`navigator.serviceWorker`, `display-mode`,
 * `Notification.permission`, the WebView bridge flag) reads a browser API that
 * does not exist during server render. Gating on this lets those be computed
 * *during render* instead of assigned from an effect — which keeps the values
 * out of state, avoids the cascading re-render `react-hooks/set-state-in-effect`
 * warns about, and still produces a server snapshot that matches the first
 * client paint.
 *
 * Same pattern as `app/_components/themed-image.tsx`.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
