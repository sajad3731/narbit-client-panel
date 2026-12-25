"use client";

import React from "react";
import { cn } from "@narbit/uikit";

interface BlurCircleProps {
  className?: string;
  style?: React.CSSProperties;
  size?: number;
  blur?: number;
  color?: string;
}

/**
 * Decorative orange blurred circle used by the user summary card
 * and verification badge. Purely presentational.
 */
export const BlurCircle = React.memo(function BlurCircle({
  className,
  style,
  size = 202,
  blur = 92.8,
  color = "#FF5C00",
}: BlurCircleProps) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute rounded-full", className)}
      style={{
        ...style,
        backgroundColor: color,
        width: size,
        height: size,
        filter: `blur(${blur}px)`,
      }}
    />
  );
});
