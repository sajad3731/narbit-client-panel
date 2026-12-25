"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { RouteErrorView } from "@/components/errors";

interface RootErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Segment error boundary for the whole panel. Keeps the root layout (navbar,
 * offline banner) mounted. Connectivity failures render the offline page;
 * anything else renders the 500 page.
 */
export default function RootError({ error, reset }: RootErrorProps) {
  useEffect(() => {
    console.error("app route error", error);
    // React catches render errors here, so the global handlers never see them. No-op without a DSN.
    Sentry.captureException(error);
  }, [error]);

  return <RouteErrorView error={error} reset={reset} />;
}
