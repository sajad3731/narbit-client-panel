"use client";

import { Skeleton, cn } from "@narbit/uikit";
import Image from "next/image";
import { useState } from "react";

/**
 * Round currency logo for a history row.
 *
 * While the image is still loading a size-matched skeleton covers it, and a
 * missing or broken logo leaves a plain muted circle, so a row never shows the
 * browser's broken-image icon.
 */
export function CoinLogo({
  src,
  size,
}: {
  src: string | null | undefined;
  size: 24 | 32;
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">(
    "loading"
  );
  const [trackedSrc, setTrackedSrc] = useState(src);

  // Reset load state when the logo URL changes (render-time adjustment).
  if (src !== trackedSrc) {
    setTrackedSrc(src);
    setStatus("loading");
  }

  const box = { width: size, height: size };

  if (!src || status === "failed") {
    return (
      <span
        aria-hidden
        className="shrink-0 rounded-full bg-muted"
        style={box}
      />
    );
  }

  return (
    <span
      className="relative shrink-0 overflow-hidden rounded-full"
      style={box}
    >
      {status === "loading" ? (
        <Skeleton announce={false} className="absolute inset-0 rounded-full" />
      ) : null}
      <Image
        src={src}
        width={size}
        height={size}
        alt=""
        className={cn(
          "size-full rounded-full",
          status === "loading" && "opacity-0"
        )}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("failed")}
      />
    </span>
  );
}
