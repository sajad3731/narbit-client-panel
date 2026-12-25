"use client";

import {
  useState,
  type CSSProperties,
  type ImgHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "@/lib/utils";

type SkeletonImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string;
  wrapperClassName?: string;
  wrapperStyle?: CSSProperties;
  wrapperRef?: Ref<HTMLDivElement>;
  /** Rendered on top of the image, only after it has loaded (e.g. your footer) */
  children?: ReactNode;
};

export function SkeletonImage({
  src,
  className,
  wrapperClassName,
  wrapperStyle,
  wrapperRef,
  children,
  onLoad,
  onError,
  ...imgProps
}: SkeletonImageProps) {
  // Store the src that finished loading instead of a boolean:
  // when `src` changes, isLoaded is automatically false again (no effect/reset needed).
  const [settledSrc, setSettledSrc] = useState<string | null>(null);
  const isLoaded = settledSrc === src;

  return (
    <div
      ref={wrapperRef}
      className={cn("relative", wrapperClassName)}
      style={wrapperStyle}
    >
      {!isLoaded && (
        <div className="absolute inset-0 z-3 animate-pulse rounded-md bg-muted" />
      )}

      {/* eslint-disable-next-line @next/next/no-img-element -- CORS image captured to canvas for sharing */}
      <img
        {...imgProps}
        alt={imgProps.alt ?? ""}
        ref={(el) => {
          // covers cached images that finished before React attached onLoad
          if (el?.complete && el.naturalWidth > 0) setSettledSrc(src);
        }}
        src={src}
        className={cn(
          "transition-opacity duration-300",
          isLoaded ? "opacity-100" : "opacity-0",
          className
        )}
        onLoad={(e) => {
          setSettledSrc(src);
          onLoad?.(e);
        }}
        onError={(e) => {
          onError?.(e);
        }}
      />

      {isLoaded && children}
    </div>
  );
}
