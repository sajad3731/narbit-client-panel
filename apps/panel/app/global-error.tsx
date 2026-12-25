"use client";

import React, { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { UIKitProvider } from "@narbit/uikit";
import { RouteErrorView } from "@/components/errors";
import "./globals.css";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Last-resort error UI. Replaces the root layout, so it must provide
 * `html`/`body`, styles, and a theme provider. This is what users see when a
 * nested `error.tsx` chunk itself fails to load (the black "Loading chunk
 * failed" page came from the previous `next/error` fallback).
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("global app error", error);
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body>
        <UIKitProvider direction="rtl">
          <RouteErrorView error={error} reset={reset} />
        </UIKitProvider>
      </body>
    </html>
  );
}
