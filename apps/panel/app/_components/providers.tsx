"use client";

/**
 * Client Providers Wrapper
 * Wraps client-side providers that need to be in a client component.
 * On mount: registers access token getter (or, in cookie auth mode, the
 * same-origin base URL and refresh handler), 401 handler (route-aware logout +
 * redirect to signin), and initializes auth.
 *
 * The QueryClient is built by `createPanelQueryClient`, which wires the global
 * TOAST handling (QueryCache/MutationCache `onError`, dispatching on
 * `display_type`). Panel is fa-only.
 */

import React, { Suspense, useEffect, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { QueryClientProvider } from "@tanstack/react-query";
import { UIKitProvider } from "@narbit/uikit";
import {
  setAccessTokenGetter,
  setBaseUrlOverride,
  setOnUnauthorized,
  setRefreshHandler,
} from "@narbit/data";
import { useAuthStore, mobileBridge } from "@/lib/auth";
import { createPanelQueryClient } from "@/lib/api/query-client";
import { isAuthRoute } from "@/lib/api/routes";
import { BackStackProvider } from "@/lib/back-stack";
import { PostHogIdentify } from "./posthog-identify";
import { SupportModal } from "./support-modal";
import { AnnouncementsProvider } from "@/components/announcements/announcements-provider";
import { PwaProvider } from "./pwa-provider";
import { PasskeyNudge } from "@/components/passkey/PasskeyNudge";
import { purgeServiceWorkerCaches } from "@/lib/pwa/use-service-worker";
import { FiatDepositMethodProvider } from "@/components/fiat-deposit-method";
import { WalletTransferTypeProvider } from "@/components/wallet-transfer-type";
import { initializeBalanceVisibility } from "@/lib/balance-visibility";
import { isCookieAuthMode } from "@/lib/bff/auth-mode";
import { BFF_REFRESH_PATH } from "@/lib/bff/cookie-names";
import { useFcmRegistration } from "@/lib/native/use-fcm-registration";
// Keep this chunk in the webpack graph so stale cached clients that still
// dynamic-import it do not ChunkLoadError → remount /wallet.
import "@/components/banner-carousel-swiper";

interface ProvidersProps {
  children: React.ReactNode;
  direction: "ltr" | "rtl";
}

export function Providers({ children, direction }: ProvidersProps) {
  const router = useRouter();
  const initializeAuth = useAuthStore((s) => s.initializeAuth);

  const [queryClient] = useState(() => createPanelQueryClient());

  useFcmRegistration();

  // Register the bearer getter before paint / child effects so the first
  // authenticated query never races an unset getter (missing Authorization).
  //
  // Cookie auth mode has no token to hand out: requests go to the panel's own
  // origin, `proxy.ts` attaches the bearer from the HttpOnly cookie, and a 401
  // first tries the refresh route before falling through to logout.
  useLayoutEffect(() => {
    if (isCookieAuthMode()) {
      setBaseUrlOverride("");
      setRefreshHandler(async () => {
        const response = await fetch(BFF_REFRESH_PATH, {
          method: "POST",
          credentials: "same-origin",
        });
        return response.ok;
      });
    } else {
      setAccessTokenGetter(async () => {
        const tokens = await mobileBridge.getTokens();
        return tokens?.accessToken ?? null;
      });
    }
    return initializeBalanceVisibility();
  }, []);

  useEffect(() => {
    setOnUnauthorized(() => {
      // 401 reconciliation: on `(auth)` routes a 401 is an in-form credential
      // error (e.g. INVALID_CREDENTIALS on signin) handled by useApiFormError —
      // skip the logout/redirect loop. Elsewhere a 401 is session expiry
      // (TOKEN_EXPIRED) → logout + redirect. See docs/API_ERRORS.md §1-§2.
      if (isAuthRoute(window.location.pathname)) return;
      useAuthStore.getState().logout();
      router.replace("/signin");
    });
    void initializeAuth();
  }, [initializeAuth, router]);

  // Purge every cached response when a session ends.
  //
  // `logout()` clears tokens, but this QueryClient is created once for the life
  // of the mount and `router.replace('/signin')` is a client-side navigation —
  // so without this the cache survives, and the next person to sign in on the
  // same device can see the previous user's balances and bank cards rendered
  // from cache before the first refetch resolves. On a shared phone that is a
  // data leak, not a stale-UI nit.
  //
  // Subscribing to the store (rather than putting this inside `logout()`) keeps
  // `lib/auth` free of a QueryClient dependency and also covers the 401-driven
  // logout path above.
  useEffect(() => {
    return useAuthStore.subscribe((state, prevState) => {
      if (!prevState.isAuthenticated || state.isAuthenticated) return;
      queryClient.clear();
      // Only caches that could hold user-scoped bytes; hashed static assets are
      // not user data and dropping them would just cost the next user a reload.
      purgeServiceWorkerCaches(["narbit-images"]);
    });
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <UIKitProvider direction={direction}>
        <BackStackProvider>
          <FiatDepositMethodProvider>
            <WalletTransferTypeProvider>
              <PostHogIdentify />
              <PwaProvider />
              <Suspense fallback={null}>
                <PasskeyNudge />
              </Suspense>
              <Suspense fallback={null}>
                <SupportModal />
              </Suspense>
              {/* Reads the pathname, so it needs its own Suspense boundary. */}
              <Suspense fallback={null}>
                <AnnouncementsProvider />
              </Suspense>
              {children}
            </WalletTransferTypeProvider>
          </FiatDepositMethodProvider>
        </BackStackProvider>
      </UIKitProvider>
    </QueryClientProvider>
  );
}
