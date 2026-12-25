"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Skeleton, cn } from "@narbit/uikit";

interface RemoteLogoImageProps {
  src: string | null | undefined;
  alt: string;
  size?: number;
  fallbackText?: string;
  className?: string;
  unoptimized?: boolean;
  rounded?: "full" | "none";
  /**
   * The logo URL is not known yet because the query that carries it is still
   * in flight. Renders a size-matched skeleton instead of the initials
   * fallback, which would otherwise flash the wrong letters mid-fetch.
   */
  pending?: boolean;
}

export function RemoteLogoImage({
  src,
  alt,
  size = 24,
  fallbackText,
  className,
  unoptimized = false,
  rounded = "full",
  pending = false,
}: RemoteLogoImageProps) {
  const [isLoading, setIsLoading] = useState(Boolean(src));
  const [hasError, setHasError] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState(src);

  // Reset load state when the logo URL changes (render-time adjustment).
  if (src !== loadedSrc) {
    setLoadedSrc(src);
    setIsLoading(Boolean(src));
    setHasError(false);
  }

  const radiusClass = rounded === "full" ? "rounded-full" : "rounded-none";

  if (pending) {
    return (
      <Skeleton
        announce={false}
        className={cn("shrink-0", radiusClass, className)}
        style={{ width: size, height: size }}
      />
    );
  }

  const showFallback = !src || hasError;
  const initials = (fallbackText ?? alt).slice(0, 2).toUpperCase();

  if (showFallback) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center bg-muted font-bold text-foreground uppercase",
          radiusClass,
          className
        )}
        style={{
          width: size,
          height: size,
          fontSize: Math.max(size * 0.35, 10),
        }}
        aria-label={alt}
      >
        {initials}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden",
        radiusClass,
        className
      )}
      style={{ width: size, height: size }}
    >
      {isLoading ? (
        <Skeleton
          announce={false}
          className={cn("absolute inset-0", radiusClass)}
        />
      ) : null}
      <Image
        src={src}
        alt={alt}
        width={size}
        height={size}
        className={cn("size-full object-cover", isLoading && "opacity-0")}
        unoptimized={unoptimized}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
      />
    </div>
  );
}
