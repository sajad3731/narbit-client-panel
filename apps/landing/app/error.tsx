"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/browser";
import { useLanguage } from "@narbit/i18n";
import Error500Page from "./_components/error-500";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  const { dictionary } = useLanguage();
  const errors = dictionary?.errors as Record<string, string> | undefined;

  useEffect(() => {
    // React catches render errors here, so the browser SDK's global handlers never see them. Reporting is a
    // no-op when no DSN is configured (see instrumentation-client.ts). The console line stays unconditional:
    // a 500 in production is worth a line in whatever session recording or log drain is watching.
    console.error("landing route error", error);
    Sentry.captureException(error);
  }, [error]);

  return (
    <Error500Page
      error={error}
      reset={reset}
      strings={
        errors?.serverErrorTitle
          ? {
              title: errors.serverErrorTitle,
              description: errors.serverErrorDescription ?? "",
              refresh: errors.refresh ?? "",
            }
          : undefined
      }
    />
  );
}
