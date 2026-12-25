"use client";

/**
 * Branded no-connection view.
 * Layout mirrors `server-error-view.tsx` and `app/not-found.tsx`.
 *
 * Two surfaces use it: `app/offline/page.tsx` (which the service worker serves
 * when a navigation fails) and any caller that wants a full-page connectivity
 * block. The distinction it draws — no internet vs. our API being unreachable —
 * matters on the networks this panel runs on, where a reachable CDN and an
 * unreachable API is a routine state rather than an edge case.
 */

import React, { useCallback, useState } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { Button, Spinner, useTheme } from "@narbit/uikit";
import faOffline from "@narbit/i18n/locales/fa/panel/offline.json";
import { useIsClient } from "@/lib/pwa/use-is-client";
import { useOnlineStatus } from "@/lib/pwa/use-online-status";
import {
  offlineIllustrationDark,
  offlineIllustrationLight,
} from "./offline-illustration";

interface OfflineViewProps {
  /**
   * Where to go once connectivity is confirmed. Defaults to reloading the
   * current URL, which is right for the SW fallback: the user asked for a real
   * route and got this instead, so retrying means re-requesting what they wanted.
   */
  onRecovered?: () => void;
}

export function OfflineView({ onRecovered }: OfflineViewProps) {
  const dict = faOffline;
  const { status, checking, recheck } = useOnlineStatus();
  const [attempted, setAttempted] = useState(false);
  const isClient = useIsClient();
  const { theme, resolvedTheme } = useTheme();
  // Light on the server and the first client paint, same as ThemedImage.
  const isDark = isClient && (resolvedTheme || theme) === "dark";
  const illustration = isDark
    ? offlineIllustrationDark
    : offlineIllustrationLight;

  const handleRetry = useCallback(async () => {
    const next = await recheck();
    setAttempted(true);

    if (next !== "online") return;

    if (onRecovered) {
      onRecovered();
      return;
    }
    window.location.reload();
  }, [recheck, onRecovered]);

  const apiOnlyFailure = status === "origin-only";
  const title = apiOnlyFailure ? dict.apiUnreachableTitle : dict.title;
  const description = apiOnlyFailure
    ? dict.apiUnreachableDescription
    : dict.description;

  return (
    <div className="mx-auto -mt-20 flex min-h-dvh max-w-5xl flex-col-reverse items-center justify-center gap-10 px-4 text-center md:flex-row md:justify-between">
      <div className="flex w-full flex-col items-center space-y-4 md:items-start">
        <div className="flex items-center gap-2 text-muted-foreground">
          <WifiOff className="h-5 w-5" />
        </div>
        <h1 className="mb-4 text-3xl font-bold text-foreground md:ltr:text-left md:rtl:text-right">
          {title}
        </h1>
        <p className="mb-8 text-sm font-medium text-foreground md:ltr:text-left md:rtl:text-right">
          {description}
        </p>

        <Button
          size="lg"
          className="w-full md:w-auto"
          onClick={handleRetry}
          data-attr="error-offline-view-retry-btn-retry-connection"
          id="error-offline-view-retry-btn-retry-connection"
          disabled={checking}
        >
          {checking ? (
            <>
              <Spinner className="h-4 w-4" />
              {dict.checking}
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              {dict.retry}
            </>
          )}
        </Button>

        {/*
          Only after a retry that failed. Showing it on first paint would state
          the obvious, and showing it while a probe is running would contradict
          the spinner.
        */}
        {attempted && !checking && status !== "online" ? (
          <p
            className="text-sm font-medium text-destructive md:ltr:text-left md:rtl:text-right"
            role="status"
            aria-live="polite"
          >
            {dict.stillOffline}
          </p>
        ) : null}
      </div>

      {/*
        Data URL, not next/image. The optimizer URL is a second request, and
        that request fails in the exact state this screen exists for.
      */}
      {/* eslint-disable-next-line @next/next/no-img-element -- bytes are inlined; the optimizer URL is unreachable offline */}
      <img
        src={illustration}
        alt={title}
        width={440}
        height={280}
        className="object-cover"
      />
    </div>
  );
}
