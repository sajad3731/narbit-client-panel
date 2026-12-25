"use client";

import React, { useState } from "react";
import { cn } from "@narbit/uikit";

/** Square flag artwork for an ISO 3166-1 alpha-2 code, or undefined without one. */
export function flagSrc(code: string | null | undefined): string | undefined {
  return code && /^[A-Za-z]{2}$/.test(code)
    ? `/assets/flags/${code.toUpperCase()}.svg`
    : undefined;
}

/**
 * Round country flag. The artwork is a square SVG per country code (see
 * `public/assets/flags`), so every flag is drawn the same on every device;
 * emoji flags differ between systems and are missing on Windows. A code with
 * no artwork falls back to the emoji.
 */
export function FlagCircle({
  code,
  fallback,
  size,
  className,
}: {
  /** ISO 3166-1 alpha-2 country code (`GiftCardRegion.code`). */
  code: string | undefined;
  /** Emoji flag (`GiftCardRegion.flag`), shown when there is no artwork. */
  fallback?: string;
  /** Diameter in px. */
  size: number;
  className?: string;
}) {
  const src = flagSrc(code);
  const [failedSrc, setFailedSrc] = useState<string>();
  const showArtwork = src !== undefined && src !== failedSrc;
  return (
    <span
      aria-hidden="true"
      className={cn(
        // The hairline keeps white-edged flags (Japan, Poland) round on white.
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted leading-none after:absolute after:inset-0 after:rounded-full after:ring-1 after:ring-black/10 after:ring-inset dark:after:ring-white/15",
        className
      )}
      style={{ width: size, height: size, fontSize: size * 1.45 }}
    >
      {showArtwork ? (
        // eslint-disable-next-line @next/next/no-img-element -- a 1–5 kB static SVG: nothing for the image optimizer to do
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailedSrc(src)}
          className="size-full object-cover"
        />
      ) : (
        fallback
      )}
    </span>
  );
}
