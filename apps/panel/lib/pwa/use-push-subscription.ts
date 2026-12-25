"use client";

import { useCallback, useEffect, useState } from "react";
import {
  useApiRouterTypeNOTIFICATIONRegisterWebPushSubscription,
  useApiRouterTypeNOTIFICATIONUnregisterWebPushSubscription,
} from "@narbit/data/hooks/notification";
import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { useIsClient } from "./use-is-client";

/**
 * VAPID application server key, base64url.
 *
 * OPEN ITEM: the backend exposes register/unregister for Web Push subscriptions
 * but the generated client has no endpoint serving the public key, and
 * `GetStartupConfig` does not carry one either. Until that is settled this is a
 * baked env var; if the backend adds a field, read it from startup config
 * instead so the key can rotate without a rebuild.
 *
 * When unset, every entry point here reports "unsupported" and nothing is
 * offered to the user — no half-working notification toggle.
 */
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";

export type PushPermission = "unsupported" | "default" | "granted" | "denied";

export interface PushSubscriptionState {
  permission: PushPermission;
  /** True once this browser is subscribed AND registered with the backend. */
  subscribed: boolean;
  busy: boolean;
  /** Ask for permission and subscribe. Must be called from a user gesture. */
  subscribe: () => Promise<boolean>;
  unsubscribe: () => Promise<void>;
}

/** Web Push wants a Uint8Array; VAPID keys travel as base64url text. */
function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const normalized = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(normalized);
  // Backed by an explicit ArrayBuffer: `new Uint8Array(length)` is typed as
  // Uint8Array<ArrayBufferLike>, which does not satisfy BufferSource because it
  // could be SharedArrayBuffer-backed.
  const output = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

/** PushSubscription keys are ArrayBuffers; the API takes base64url strings. */
function encodeKey(
  subscription: PushSubscription,
  name: "p256dh" | "auth"
): string | undefined {
  const key = subscription.getKey(name);
  if (!key) return undefined;
  const bytes = new Uint8Array(key);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function isSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window &&
    VAPID_PUBLIC_KEY.length > 0
  );
}

/**
 * Web Push subscription lifecycle.
 *
 * Permission is requested ONLY from an explicit user action (the toggle in
 * profile → notifications). Never call `subscribe()` on mount: an unprompted
 * permission dialog on a financial panel is both a dark pattern and a
 * guaranteed "block", which is permanent per-origin in Chrome.
 */
export function usePushSubscription(): PushSubscriptionState {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const storeUserUuid = useAuthStore((s) => s.user?.id);
  const userUuid = storeUserUuid ?? getStoredUserUuid() ?? null;

  const isClient = useIsClient();
  // Overridden only by `Notification.requestPermission()` in `subscribe()`;
  // otherwise the live browser value is read during render, so there is no
  // state to keep in sync and no effect assigning it.
  const [grantedOverride, setGrantedOverride] = useState<PushPermission | null>(
    null
  );
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);

  const permission: PushPermission =
    grantedOverride ??
    (isClient && isSupported() ? Notification.permission : "unsupported");

  const registerMutation =
    useApiRouterTypeNOTIFICATIONRegisterWebPushSubscription(
      SUPPRESS_ERROR_TOAST
    );
  const unregisterMutation =
    useApiRouterTypeNOTIFICATIONUnregisterWebPushSubscription(
      SUPPRESS_ERROR_TOAST
    );

  // Only reconciles `subscribed` with the browser's actual PushManager state.
  // `permission` is derived above, so nothing is assigned synchronously here.
  useEffect(() => {
    if (!isSupported()) return;

    let cancelled = false;
    void navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((existing) => {
        if (!cancelled) setSubscribed(existing !== null);
      })
      .catch(() => {
        if (!cancelled) setSubscribed(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback(
    async (subscription: PushSubscription) => {
      if (!userUuid) return;
      await registerMutation.mutateAsync({
        userUuid,
        data: {
          endpoint: subscription.endpoint,
          p256dh_key: encodeKey(subscription, "p256dh"),
          auth_key: encodeKey(subscription, "auth"),
          user_agent: navigator.userAgent,
        },
      });
    },
    [registerMutation, userUuid]
  );

  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!isSupported() || !userUuid) return false;

    setBusy(true);
    try {
      const result = await Notification.requestPermission();
      setGrantedOverride(result);
      if (result !== "granted") return false;

      const registration = await navigator.serviceWorker.ready;
      // Reuse an existing subscription rather than creating a second one — the
      // browser would return the same endpoint anyway, but re-registering it
      // keeps the backend's record fresh after a token rotation.
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        }));

      await persist(subscription);
      setSubscribed(true);
      return true;
    } catch (error) {
      console.warn("[pwa] push subscribe failed", error);
      return false;
    } finally {
      setBusy(false);
    }
  }, [persist, userUuid]);

  const unsubscribe = useCallback(async (): Promise<void> => {
    if (!isSupported()) return;

    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        setSubscribed(false);
        return;
      }

      // Tell the backend BEFORE dropping it locally: once `unsubscribe()` runs
      // the endpoint is gone from this browser and the server row would be
      // orphaned, pushing to a dead endpoint forever.
      if (userUuid) {
        await unregisterMutation
          .mutateAsync({ userUuid, data: { endpoint: subscription.endpoint } })
          .catch(() => {
            // Server-side cleanup can be retried; local intent still wins.
          });
      }

      await subscription.unsubscribe();
      setSubscribed(false);
    } finally {
      setBusy(false);
    }
  }, [unregisterMutation, userUuid]);

  // The browser can rotate a subscription on its own; the worker relays that.
  useEffect(() => {
    if (!isSupported() || !isAuthenticated) return;

    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== "PUSH_SUBSCRIPTION_CHANGED") return;
      void navigator.serviceWorker.ready
        .then((registration) => registration.pushManager.getSubscription())
        .then((subscription) =>
          subscription ? persist(subscription) : undefined
        )
        .catch(() => undefined);
    };

    navigator.serviceWorker.addEventListener("message", onMessage);
    return () =>
      navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [isAuthenticated, persist]);

  return { permission, subscribed, busy, subscribe, unsubscribe };
}
