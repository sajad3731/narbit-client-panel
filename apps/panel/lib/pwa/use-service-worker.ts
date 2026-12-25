"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SW_ENABLED, SW_URL } from "./version";

/** How often an open tab asks the server whether a newer worker exists. */
const UPDATE_POLL_MS = 15 * 60 * 1000;

/** Caches owned by the worker, dropped wholesale when the kill switch is off. */
const OWNED_CACHE_PREFIX = "narbit-";

export interface ServiceWorkerState {
  /** A new build is installed and parked in `waiting`, ready to take over. */
  updateReady: boolean;
  /** Activate the waiting worker and reload. No-op if nothing is waiting. */
  applyUpdate: () => void;
}

function isSupported(): boolean {
  return typeof navigator !== "undefined" && "serviceWorker" in navigator;
}

/**
 * Removes every trace of the worker. Runs when `NEXT_PUBLIC_ENABLE_SW` is not
 * "1" — the kill switch. Without this, disabling the flag would only stop *new*
 * registrations while every already-installed client kept serving from a worker
 * nobody can update, which is the worst possible failure mode for a panel that
 * moves money.
 */
async function teardown(): Promise<void> {
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations.map((registration) => registration.unregister())
    );

    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(OWNED_CACHE_PREFIX))
          .map((key) => caches.delete(key))
      );
    }
  } catch (error) {
    console.warn("[pwa] service worker teardown failed", error);
  }
}

/**
 * Registers the worker and surfaces "a new build is ready".
 *
 * Update detection depends on `/sw.js` bytes changing per release — the version
 * string that `scripts/build-sw.mjs` stamps in — and on the server sending
 * `Cache-Control: no-cache` for it (set in next.config.js). If a CDN ever caches
 * `/sw.js`, `update()` compares the old file against itself and updates stop
 * being detected, silently. That is the first thing to check if releases stop
 * reaching users.
 */
export function useServiceWorker(): ServiceWorkerState {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  // `controllerchange` can fire more than once; reloading twice would throw the
  // user back to the top of the page a second time for no reason.
  const reloadedRef = useRef(false);

  useEffect(() => {
    if (!isSupported()) return;

    if (!SW_ENABLED) {
      void teardown();
      return;
    }

    let cancelled = false;

    const trackInstalling = (worker: ServiceWorker) => {
      worker.addEventListener("statechange", () => {
        // `controller` is null on the very first install. Prompting then would
        // ask a user who just opened the app to reload it for "an update".
        if (
          worker.state === "installed" &&
          navigator.serviceWorker.controller
        ) {
          if (!cancelled) setWaiting(worker);
        }
      });
    };

    // A page that loaded without a worker gets its first controller from
    // `clients.claim()` in the worker's activate step. That is a first install,
    // not an update — reloading there would restart a first-time visitor's page
    // seconds after it opened (and replay anything on screen, like the iOS
    // install guide).
    let hasController = navigator.serviceWorker.controller !== null;

    const onControllerChange = () => {
      if (!hasController) {
        hasController = true;
        return;
      }
      if (reloadedRef.current) return;
      reloadedRef.current = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange
    );

    void navigator.serviceWorker
      .register(SW_URL)
      .then((registration) => {
        if (cancelled) return;
        registrationRef.current = registration;

        // A worker can already be waiting from a previous visit.
        if (registration.waiting && navigator.serviceWorker.controller) {
          setWaiting(registration.waiting);
        }
        if (registration.installing) {
          trackInstalling(registration.installing);
        }

        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (installing) trackInstalling(installing);
        });
      })
      .catch((error) => {
        // A failed registration must never break the app — it only costs the
        // offline page and the update prompt.
        console.warn("[pwa] service worker registration failed", error);
      });

    const checkForUpdate = () => {
      void registrationRef.current?.update().catch(() => {
        // Offline, or the server is unreachable. Nothing to do; the next tick
        // or the next foreground will retry.
      });
    };

    // Three triggers, covering the three ways a stale tab comes back to life:
    // returning to the tab, sitting open for a long session, and reconnecting.
    const onVisibility = () => {
      if (document.visibilityState === "visible") checkForUpdate();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("online", checkForUpdate);
    const pollId = setInterval(checkForUpdate, UPDATE_POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(pollId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("online", checkForUpdate);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange
      );
    };
  }, []);

  const applyUpdate = useCallback(() => {
    const target = waiting ?? registrationRef.current?.waiting;
    if (!target) return;
    // The worker calls `skipWaiting()`, becomes the controller, and the
    // `controllerchange` listener above does the reload.
    target.postMessage({ type: "SKIP_WAITING" });
  }, [waiting]);

  return { updateReady: waiting !== null, applyUpdate };
}

/**
 * Tells the worker to drop caches that could hold user-scoped bytes.
 * Called on logout alongside `queryClient.clear()`.
 */
export function purgeServiceWorkerCaches(cacheNames?: string[]): void {
  if (!isSupported()) return;
  navigator.serviceWorker.controller?.postMessage({
    type: "PURGE_CACHES",
    caches: cacheNames,
  });
}
