"use client";

/**
 * Picks the offline page or the 500 page for a route error boundary.
 *
 * A dropped connection paints the offline shell first (service worker), then
 * the app router rejects the follow-up RSC fetch and lands here. That second
 * paint has to stay the offline page — showing خطای 500 after it is the bug.
 */

import { useSyncExternalStore } from "react";
import { isConnectivityError } from "./is-connectivity-error";
import { OfflineView } from "./offline-view";
import { ServerErrorView } from "./server-error-view";

interface RouteErrorViewProps {
  error?: Error & { digest?: string };
  reset?: () => void;
}

function subscribeToBrowserOnline(onStoreChange: () => void) {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);
  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
}

function readBrowserOffline() {
  return navigator.onLine === false;
}

/** Server snapshot is "online" so an SSR'd 500 still hydrates as a 500. */
function readBrowserOfflineOnServer() {
  return false;
}

export function RouteErrorView({ error, reset }: RouteErrorViewProps) {
  const browserOffline = useSyncExternalStore(
    subscribeToBrowserOnline,
    readBrowserOffline,
    readBrowserOfflineOnServer
  );

  if (browserOffline || isConnectivityError(error)) {
    return <OfflineView />;
  }

  return <ServerErrorView error={error} reset={reset} />;
}
