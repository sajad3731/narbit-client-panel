"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/browser";
import { UIKitProvider } from "@narbit/uikit";
import Error500Page from "./_components/error-500";
import "./globals.css";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Last-resort error UI. Replaces the root layout (`app/layout.tsx`), so
 * it has to supply `html`/`body` and the stylesheet itself, and none of the
 * app's providers are mounted. UIKitProvider is included because the view's
 * `ThemedImage` reads the theme; there is no LanguageProvider, so Error500Page
 * falls back to its Persian defaults.
 *
 * This is what a visitor sees when the root layout itself throws, or when a
 * nested `error.tsx` chunk fails to load — the case that otherwise renders
 * Next's unstyled default page.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("landing global error", error);
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body>
        <UIKitProvider direction="rtl">
          <Error500Page error={error} reset={reset} />
        </UIKitProvider>
      </body>
    </html>
  );
}
