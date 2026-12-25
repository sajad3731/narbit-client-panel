"use client";

import * as React from "react";

const VARS = [
  "--gcv-rx",
  "--gcv-ry",
  "--gcv-px",
  "--gcv-py",
  "--gcv-mx",
  "--gcv-my",
] as const;

/** Max tilt in degrees, around each axis. */
const TILT_X = 8;
const TILT_Y = 11;

export interface GiftCardSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Follow the mouse with a 3D tilt, glare and layer parallax. */
  tilt?: boolean;
}

/**
 * Root element of `GiftCardVisual`. With `tilt`, mouse movement over the card
 * writes CSS variables (`--gcv-rx/ry` tilt, `--gcv-px/py` parallax in
 * −0.5…0.5, `--gcv-mx/my` glare position) that `gift-card.css` turns into
 * motion; nothing re-renders. Touch, pen and reduced-motion users get the
 * plain hover state.
 */
export function GiftCardSurface({
  tilt = false,
  onPointerMove,
  onPointerLeave,
  ...props
}: GiftCardSurfaceProps) {
  const frame = React.useRef(0);

  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);

  if (!tilt) {
    return (
      <div
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        {...props}
      />
    );
  }

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(
      Math.max((event.clientX - rect.left) / rect.width, 0),
      1
    );
    const y = Math.min(
      Math.max((event.clientY - rect.top) / rect.height, 0),
      1
    );

    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.dataset.tilting = "true";
      el.style.setProperty(
        "--gcv-rx",
        `${((0.5 - y) * TILT_X * 2).toFixed(2)}deg`
      );
      el.style.setProperty(
        "--gcv-ry",
        `${((x - 0.5) * TILT_Y * 2).toFixed(2)}deg`
      );
      el.style.setProperty("--gcv-px", (x - 0.5).toFixed(3));
      el.style.setProperty("--gcv-py", (y - 0.5).toFixed(3));
      el.style.setProperty("--gcv-mx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--gcv-my", `${(y * 100).toFixed(1)}%`);
    });
  };

  const handleLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(event);
    cancelAnimationFrame(frame.current);
    const el = event.currentTarget;
    delete el.dataset.tilting;
    for (const name of VARS) el.style.removeProperty(name);
  };

  return (
    <div {...props} onPointerMove={handleMove} onPointerLeave={handleLeave} />
  );
}
