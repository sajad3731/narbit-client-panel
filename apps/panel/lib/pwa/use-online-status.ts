"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { probeReachability, type ReachabilityStatus } from "./reachability";

function subscribeBrowserOnline(onStoreChange: () => void) {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);
  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
}

function getBrowserOnlineSnapshot() {
  return navigator.onLine;
}

/** Optimistic SSR seed. A client that is already offline updates after hydration. */
function getServerBrowserOnlineSnapshot() {
  return true;
}

export interface OnlineStatus {
  /** Latest probe verdict. Optimistic ("online") until the first probe lands. */
  status: ReachabilityStatus;
  /** True while a probe is in flight — drives the retry button's spinner. */
  checking: boolean;
  /** True when nothing useful can be done: no internet, or no API. */
  isOffline: boolean;
  /** Force a fresh probe. Resolves with the new status. */
  recheck: () => Promise<ReachabilityStatus>;
}

/**
 * Connectivity state for the UI.
 *
 * Seeds optimistically rather than probing on mount: the common case is a
 * working connection, and flashing an offline banner for the duration of a
 * round trip on every page load is worse than being briefly wrong. The browser's
 * `offline` event covers the abrupt-drop case immediately and for free. That
 * event does not replay, so a document that loaded after the drop reads
 * `navigator.onLine` through `useSyncExternalStore` instead of an effect.
 */
export function useOnlineStatus(): OnlineStatus {
  const browserOnline = useSyncExternalStore(
    subscribeBrowserOnline,
    getBrowserOnlineSnapshot,
    getServerBrowserOnlineSnapshot
  );
  const [status, setStatus] = useState<ReachabilityStatus>("online");
  const [checking, setChecking] = useState(false);

  // False is authoritative. Remember it in state so a later `online` event
  // stays offline until the probe confirms the interface that just returned.
  if (!browserOnline && status !== "offline") {
    setStatus("offline");
  }

  // Guards against a slow probe resolving after unmount, and against two
  // overlapping probes (rapid retry taps) racing to set contradictory state.
  const mountedRef = useRef(true);
  const inFlightRef = useRef<Promise<ReachabilityStatus> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const recheck = useCallback(async (): Promise<ReachabilityStatus> => {
    if (inFlightRef.current) return inFlightRef.current;

    setChecking(true);
    const probe = probeReachability().finally(() => {
      inFlightRef.current = null;
      if (mountedRef.current) setChecking(false);
    });
    inFlightRef.current = probe;

    const next = await probe;
    if (mountedRef.current) setStatus(next);
    return next;
  }, []);

  useEffect(() => {
    // `offline` is authoritative — the interface is gone, skip the probe.
    const handleOffline = () => setStatus("offline");
    // `online` only means an interface appeared. Whether anything is actually
    // reachable through it is a separate question, so verify before clearing.
    const handleOnline = () => void recheck();

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, [recheck]);

  const resolved: ReachabilityStatus = browserOnline ? status : "offline";

  return {
    status: resolved,
    checking,
    isOffline: resolved !== "online",
    recheck,
  };
}
