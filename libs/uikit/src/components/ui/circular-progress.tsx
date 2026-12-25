"use client";

import { cn } from "../../lib/utils";
import { Children, useEffect, useState } from "react";

export interface CircularProgressProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** 0–100 */
  value: number;
  /** Diameter of the ring itself, in px */
  size?: number;
  strokeWidth?: number;
  /** Distance from the ring's edge to each child's center. Only used when placement="orbit". */
  orbitGap?: number;
  /** Animation duration in ms — for timer-driven fills, match your update interval (e.g. 1000) */
  duration?: number;
  /**
   * "linear": constant speed — use this when `value` updates on a steady timer/interval,
   * otherwise you get a visible decelerate-then-reaccelerate hitch at every tick.
   * "easeOut": decelerates into the target — nicer for one-off or user-triggered changes.
   */
  easing?: "linear" | "easeOut";
  /**
   * "center": children sit inside the ring, masked to a circle (video/avatar preview, camera capture UI).
   * "orbit": children are spaced evenly around the outside of the ring (avatar stack, badges).
   */
  placement?: "center" | "orbit";
  /** Show the animated "72%" label */
  showLabel?: boolean;
  /** Show the background track circle */
  showTrack?: boolean;
  trackClassName?: string;
  progressClassName?: string;
  labelClassName?: string;
  children?: React.ReactNode;
}

export function CircularProgress({
  value,
  size = 200,
  strokeWidth = 12,
  orbitGap = 28,
  duration = 1000,
  easing = "linear",
  placement = "center",
  showLabel = true,
  showTrack = true,
  trackClassName,
  progressClassName,
  labelClassName,
  className,
  children,
  ...props
}: CircularProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const [animatedValue, setAnimatedValue] = useState(0);
  const [displayValue, setDisplayValue] = useState(0);

  // Kick off the ring fill on mount / whenever value changes.
  //
  // The rAF exists to give the browser one frame at the previous offset, so the
  // CSS transition has something to animate from. But rAF callbacks are never
  // delivered while the tab is hidden, which left the ring pinned at 0 for
  // anything driven by a timer in a background tab. The timeout is the fallback
  // that still lands the value; whichever fires first wins, and setting the
  // same number twice is a no-op.
  useEffect(() => {
    const raf = requestAnimationFrame(() => setAnimatedValue(clamped));
    const fallback = setTimeout(() => setAnimatedValue(clamped), 100);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fallback);
    };
  }, [clamped]);

  // Animate the numeric label in step with the ring (eased, not linear)
  useEffect(() => {
    let start: number | null = null;
    const from = displayValue;
    const to = clamped;
    let raf: number;

    const step = (timestamp: number) => {
      if (start === null) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased =
        easing === "linear" ? progress : 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(from + (to - from) * eased));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animate from the current display value; restart only on target changes
  }, [clamped, duration, easing]);

  const dashOffset = circumference - (animatedValue / 100) * circumference;
  const items = Children.toArray(children);
  const count = items.length;
  const orbit = size / 2 + strokeWidth / 2 + orbitGap;
  const containerSize = placement === "orbit" ? size + orbit * 2 : size;

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center",
        className
      )}
      style={{ width: containerSize, height: containerSize }}
      {...props}
    >
      {placement === "orbit" ? (
        items.map((child, i) => {
          const angle = (360 / count) * i - 90; // 12 o'clock start
          const rad = (angle * Math.PI) / 180;
          const x = Math.cos(rad) * orbit;
          const y = Math.sin(rad) * orbit;
          return (
            <div
              key={i}
              className="absolute top-1/2 left-1/2 animate-in zoom-in-75 fade-in"
              style={{
                transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
                animationDelay: `${i * 60}ms`,
                animationFillMode: "backwards",
              }}
            >
              {child}
            </div>
          );
        })
      ) : (
        <div
          className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full"
          style={{
            width: size - strokeWidth * 2,
            height: size - strokeWidth * 2,
          }}
        >
          {children}
        </div>
      )}

      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        {showTrack && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            fill="none"
            className={cn("stroke-muted", trackClassName)}
          />
        )}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: `stroke-dashoffset ${duration}ms ${
              easing === "linear" ? "linear" : "cubic-bezier(0.65, 0, 0.35, 1)"
            }`,
          }}
          className={cn("stroke-primary", progressClassName)}
        />
      </svg>

      {showLabel && (
        <div className="inset-0 absolute flex items-center justify-center">
          <span
            className={cn(
              "text-2xl font-semibold tabular-nums",
              labelClassName
            )}
          >
            {displayValue}%
          </span>
        </div>
      )}
    </div>
  );
}
