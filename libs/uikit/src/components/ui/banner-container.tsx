"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { Skeleton } from "./skeleton";

export type BannerContainerProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  src?: string | null;
  /** API / data still resolving (no src yet). */
  isLoading?: boolean;
  alt?: string;
  /** Optional link wrapping the banner (dashboard promotional cards). */
  href?: string | null;
  /**
   * Aspect lock — container height is derived from width only.
   * Default: 16:9 mobile, 21:9 from `sm` up (dashboard promo banners).
   */
  aspectClassName?: string;
};

/**
 * Zero-CLS banner shell: aspect-ratio box owns the height; skeleton and image
 * both paint into `absolute inset-0` so layout never shifts on load.
 */
function BannerContainer({
  src,
  isLoading = false,
  alt = "",
  href,
  className,
  aspectClassName = "min-h-[148px] md:min-h-[128px]",
  ...props
}: BannerContainerProps) {
  const [imageLoaded, setImageLoaded] = React.useState(false);
  const [loadedSrc, setLoadedSrc] = React.useState(src);

  // Reset load state when the banner URL changes (render-time adjustment).
  if (src !== loadedSrc) {
    setLoadedSrc(src);
    setImageLoaded(false);
  }

  const showSkeleton = isLoading || !src || !imageLoaded;

  const frame = (
    <div
      role={showSkeleton ? "status" : undefined}
      aria-live={showSkeleton ? "polite" : undefined}
      aria-busy={showSkeleton || undefined}
      className={cn(
        "rounded-lg relative w-full overflow-hidden border border-border/40 bg-muted",
        aspectClassName,
        className
      )}
      {...props}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- remote CMS banner URLs; sizes vary
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          className={cn(
            "inset-0 ease-in-out absolute h-full w-full object-cover transition-opacity duration-300",
            imageLoaded ? "opacity-100" : "opacity-0"
          )}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageLoaded(true)}
        />
      ) : null}

      <div
        aria-hidden={!showSkeleton}
        className={cn(
          "inset-0 gap-3 p-5 ease-in-out sm:p-6 absolute z-10 flex flex-col justify-center bg-linear-to-br from-muted via-muted/90 to-accent/25 transition-opacity duration-300",
          showSkeleton ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div
          aria-hidden
          className="-end-10 -top-12 size-44 pointer-events-none absolute rounded-full bg-primary/8"
        />
        <div
          aria-hidden
          className="-bottom-8 -start-6 size-36 blur-2xl pointer-events-none absolute rounded-full bg-primary/10"
        />
        <Skeleton
          announce={false}
          className="h-5 rounded-md relative z-10 w-[42%] max-w-[220px] bg-background/45"
        />
        <Skeleton
          announce={false}
          className="h-3 rounded-md relative z-10 w-[58%] max-w-[300px] bg-background/35"
        />
        <Skeleton
          announce={false}
          className="mt-1 h-9 w-24 relative z-10 rounded-full bg-background/55"
        />
      </div>
    </div>
  );

  if (href) {
    return (
      <a href={href} className="block w-full" aria-label={alt || undefined}>
        {frame}
      </a>
    );
  }

  return frame;
}

export { BannerContainer };
