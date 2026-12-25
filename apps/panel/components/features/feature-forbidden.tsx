"use client";

/**
 * Feature Forbidden View
 * Rendered in place by `FeatureGuard` when a route's feature is HIDDEN or
 * DISABLED (no redirect; the URL is preserved). Layout mirrors `not-found.tsx`.
 * Strings live in the `panel` fa i18n namespace.
 */

import React from "react";
import Link from "next/link";
import { House } from "lucide-react";
import { Button } from "@narbit/uikit";
import faFeatureForbidden from "@narbit/i18n/locales/fa/panel/featureForbidden.json";
import { ThemedImage } from "@/app/_components/themed-image";
import type { FeatureState } from "@/lib/features";

interface FeatureForbiddenProps {
  /** State of the blocked feature; `name` is the API's localized display name. */
  state: FeatureState;
}

export function FeatureForbidden({ state }: FeatureForbiddenProps) {
  const dict = faFeatureForbidden;

  return (
    <div className="mx-auto -mt-20 flex min-h-dvh max-w-5xl flex-col-reverse items-center justify-center gap-10 px-4 text-center md:flex-row md:justify-between">
      <div className="flex w-full flex-col items-center space-y-4 md:items-start">
        <h1 className="mb-4 text-right text-xl font-bold text-foreground">
          {state.name}
        </h1>
        <p className="mb-8 text-right text-xs font-medium text-muted-foreground">
          صفحه مورد نظر در حال حاضر در دسترس نیست. لطفا دوباره تلاش کنید.
        </p>
        <Button size="lg" className="w-full md:w-auto" asChild>
          <Link
            href="/"
            data-attr="error-feature-forbidden-link-go-to-dashboard"
            id="error-feature-forbidden-link-go-to-dashboard"
          >
            <House className="h-4 w-4" />
            {dict.backToDashboard}
          </Link>
        </Button>
      </div>
      <ThemedImage
        src="/assets/images/errors/forbidden.webp"
        alt={dict.title}
        width={440}
        height={280}
        className="object-cover"
        priority
      />
    </div>
  );
}
