"use client";

/**
 * Looping face-scan / fingerprint draw-on, ported from
 * `scan-fingerprint-loop.svg`. Stroke follows `currentColor` so it tracks the
 * theme. Motion is in `app/globals.css` (`.biometric-scan-loop`); reduced
 * motion freezes on the drawn fingerprint.
 */

import React from "react";
import { cn } from "@narbit/uikit";

interface ScanPath {
  d: string;
  len: string;
  delay: string;
}

const FACE_PATHS: ReadonlyArray<ScanPath> = [
  { d: "M3 7V5a2 2 0 0 1 2-2h2", len: "7.5", delay: "0s" },
  { d: "M17 3h2a2 2 0 0 1 2 2v2", len: "7.5", delay: ".07s" },
  { d: "M8 14s1.5 2 4 2 4-2 4-2", len: "9.6", delay: ".14s" },
  { d: "M21 17v2a2 2 0 0 1-2 2h-2", len: "7.5", delay: ".21s" },
  { d: "M7 21H5a2 2 0 0 1-2-2v-2", len: "7.5", delay: ".28s" },
  { d: "M9 9h.01", len: "0.4", delay: ".16s" },
  { d: "M15 9h.01", len: "0.4", delay: ".16s" },
];

const FINGERPRINT_PATHS: ReadonlyArray<ScanPath> = [
  { d: "M2 12a10 10 0 0 1 18-6", len: "25.3", delay: "0s" },
  { d: "M9 6.8a6 6 0 0 1 9 5.2v2", len: "14.9", delay: ".06s" },
  {
    d: "M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2",
    len: "10.0",
    delay: ".12s",
  },
  {
    d: "M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4",
    len: "7.5",
    delay: ".18s",
  },
  { d: "M21.8 16c.2-2 .131-5.354 0-6", len: "6.3", delay: ".24s" },
  { d: "M14 13.12c0 2.38 0 6.38-1 8.88", len: "9.3", delay: ".30s" },
  { d: "M8.65 22c.21-.66.45-1.32.57-2", len: "2.4", delay: ".36s" },
];

type LenStyle = React.CSSProperties & { "--len": string };

function ScanPaths({
  paths,
  variant,
}: {
  paths: ReadonlyArray<ScanPath>;
  variant: "face" | "fp";
}) {
  const variantClass = variant === "face" ? "bio-face-path" : "bio-fp-path";
  return paths.map((path) => (
    <path
      key={path.d}
      className={cn("bio-path", variantClass)}
      d={path.d}
      style={
        {
          "--len": path.len,
          animationDelay: path.delay,
        } as LenStyle
      }
    />
  ));
}

export function BiometricScanLoop({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cn("biometric-scan-loop h-14 w-14", className)}
      aria-hidden
    >
      <g className="bio-face-group">
        <ScanPaths paths={FACE_PATHS} variant="face" />
      </g>
      <g className="bio-fp-group">
        <ScanPaths paths={FINGERPRINT_PATHS} variant="fp" />
      </g>
    </svg>
  );
}
