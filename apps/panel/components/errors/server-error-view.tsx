"use client";

/**
 * Branded 500 / unexpected-error view.
 * Layout mirrors `app/not-found.tsx`. Used by route `error.tsx` and
 * `global-error.tsx`. Refresh always prefers a full reload for chunk-load
 * failures; otherwise calls the boundary `reset`.
 */

import React from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@narbit/uikit";
import faServerError from "@narbit/i18n/locales/fa/panel/serverError.json";
import { ThemedImage } from "@/app/_components/themed-image";
import { isChunkLoadError } from "./is-chunk-load-error";

interface ServerErrorViewProps {
  error?: Error & { digest?: string };
  /** Next.js error-boundary reset. Optional for global-error edge cases. */
  reset?: () => void;
}

export function ServerErrorView({ error, reset }: ServerErrorViewProps) {
  const dict = faServerError;

  const handleRefresh = () => {
    if (error && isChunkLoadError(error)) {
      window.location.reload();
      return;
    }

    if (reset) {
      reset();
      return;
    }

    window.location.reload();
  };

  return (
    <div className="mx-auto -mt-20 flex min-h-dvh max-w-5xl flex-col-reverse items-center justify-center gap-10 px-4 text-center md:flex-row md:justify-between">
      <div className="flex w-full flex-col items-center space-y-4 md:items-start">
        <h1 className="mb-4 text-3xl font-bold text-foreground md:ltr:text-left md:rtl:text-right">
          {dict.title}
        </h1>
        <p className="mb-8 text-sm font-medium text-foreground md:ltr:text-left md:rtl:text-right">
          {dict.description}
        </p>
        <Button
          size="lg"
          className="w-full md:w-auto"
          onClick={handleRefresh}
          data-attr="error-server-error-view-refresh-btn-reload-page"
          id="error-server-error-view-refresh-btn-reload-page"
        >
          <RefreshCw className="h-4 w-4" />
          {dict.refresh}
        </Button>
      </div>
      <ThemedImage
        src="/assets/images/errors/not-found.webp"
        alt={dict.title}
        width={440}
        height={280}
        className="object-cover"
        priority
      />
    </div>
  );
}
