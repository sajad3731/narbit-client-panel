"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { cn } from "@narbit/uikit";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  );
}

/**
 * Whether the URL points at a GIF. Only the path's extension is available
 * client-side (the storage serves the file as-is), so a GIF stored without a
 * `.gif` extension would still animate under reduced motion.
 */
export function isGifUrl(src: string): boolean {
  try {
    return new URL(src, "https://local.invalid").pathname
      .toLowerCase()
      .endsWith(".gif");
  } catch {
    return false;
  }
}

interface FirstFrameProps {
  src: string;
  alt: string;
  onError: () => void;
}

/**
 * Still of a GIF's first frame: the file is decoded off-DOM and drawn once
 * onto a canvas, so it never animates on screen. Drawing a cross-origin image
 * only taints the canvas for reading back, which this never does.
 */
function GifFirstFrame({ src, alt, onError }: FirstFrameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext("2d")?.drawImage(image, 0, 0);
    };
    image.onerror = () => {
      if (!cancelled) onError();
    };
    image.src = src;
    return () => {
      cancelled = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [src, onError]);

  return (
    <canvas
      ref={canvasRef}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className="absolute inset-0 size-full object-contain"
    />
  );
}

interface AnnouncementImageProps {
  src: string;
  /** The title, or "" when the image is decorative. */
  alt: string;
  className?: string;
}

/**
 * Modal / drawer image (PNG, JPEG or GIF from object storage).
 *
 * - The box has a fixed 16:9 aspect ratio, so the modal opens at its final
 *   size and nothing shifts when the file arrives; the modal itself never
 *   waits for the image. Images of other ratios are letterboxed, not cropped,
 *   so text inside a banner stays readable.
 * - A failed load removes the whole box (no broken-image icon, no gap).
 * - Under `prefers-reduced-motion: reduce`, a GIF shows its first frame only.
 *
 * Mount with `key={src}` if `src` can change, so a failure does not carry
 * over to the next image.
 */
export function AnnouncementImage({
  src,
  alt,
  className,
}: AnnouncementImageProps) {
  const [failed, setFailed] = useState(false);
  const markFailed = useCallback(() => setFailed(true), []);
  const reducedMotion = usePrefersReducedMotion();

  if (failed) return null;

  return (
    <div
      data-announcement-image=""
      className={cn(
        "relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl bg-muted",
        className
      )}
    >
      {reducedMotion && isGifUrl(src) ? (
        <GifFirstFrame src={src} alt={alt} onError={markFailed} />
      ) : (
        // Public object-storage file of unknown size; next/image would need
        // every storage host in `images.remotePatterns` and adds nothing for
        // a one-off modal banner.
        // eslint-disable-next-line @next/next/no-img-element -- public storage file; see comment above
        <img
          src={src}
          alt={alt}
          decoding="async"
          onError={markFailed}
          className="absolute inset-0 size-full object-contain"
        />
      )}
    </div>
  );
}
