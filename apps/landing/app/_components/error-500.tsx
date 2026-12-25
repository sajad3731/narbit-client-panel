"use client";

/**
 * Branded 500 view. Layout mirrors `not-found-content.tsx`, and matches the
 * panel's `ServerErrorView` so both surfaces read the same on a bad day.
 *
 * Rendered from two places with different amounts of context around it:
 *   - `app/error.tsx`, inside the providers, which passes the active
 *     locale's strings and the boundary's `reset`.
 *   - `app/global-error.tsx`, which replaces the root layout — no
 *     LanguageProvider, so it falls back to the Persian defaults below.
 * That is why the copy arrives as props instead of via `useLanguage()`.
 */

import { Button } from "@narbit/uikit";
import { RefreshCw } from "lucide-react";
import { ThemedImage } from "./themed-image";
import { isChunkLoadError } from "@/lib/utils/is-chunk-load-error";

export interface Error500Strings {
  title: string;
  description: string;
  refresh: string;
}

const DEFAULT_STRINGS: Error500Strings = {
  title: "خطای 500",
  description: "در حال حاضر دسترسی به سرور امکان پذیر نیست. دوباره تلاش کنید.",
  refresh: "تلاش مجدد",
};

interface Error500PageProps {
  error?: Error & { digest?: string };
  /** Next.js error-boundary reset. Absent in the global-error case. */
  reset?: () => void;
  strings?: Error500Strings;
}

const Error500Page = ({ error, reset, strings }: Error500PageProps) => {
  const t = strings ?? DEFAULT_STRINGS;

  const handleRefresh = () => {
    // A missing chunk is not recoverable by re-rendering the tree — the bundle
    // the boundary would re-render is the thing that failed to load.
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
          {t.title}
        </h1>
        <p className="mb-8 text-sm font-medium text-foreground md:ltr:text-left md:rtl:text-right">
          {t.description}
        </p>
        <Button
          size="lg"
          className="w-full md:w-auto"
          onClick={handleRefresh}
          data-attr="landing-error-500-refresh-btn-reload-page"
          id="landing-error-500-refresh-btn-reload-page"
        >
          <RefreshCw className="h-4 w-4" />
          {t.refresh}
        </Button>
      </div>
      <ThemedImage
        src="/assets/images/errors/not-found.webp"
        alt={t.title}
        width={440}
        height={280}
        className="object-cover"
        priority
      />
    </div>
  );
};

export default Error500Page;
