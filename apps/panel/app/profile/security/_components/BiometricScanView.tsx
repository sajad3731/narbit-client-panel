"use client";

/**
 * The "place your finger on the sensor" / "scanning your face" state shown
 * while the OS biometric prompt is up. The prompt itself is native UI drawn
 * over the WebView, so this is only what the user sees behind it.
 */

import React from "react";
import { Fingerprint, ScanFace } from "lucide-react";
import type { BiometryKind } from "@/lib/native";

interface BiometricScanViewProps {
  kind: BiometryKind;
  title: string;
}

export function BiometricScanView({ kind, title }: BiometricScanViewProps) {
  const Icon = kind === "face" ? ScanFace : Fingerprint;

  return (
    <div
      className="flex flex-1 flex-col items-center justify-center gap-4 py-16"
      dir="rtl"
      role="status"
      aria-live="polite"
    >
      <Icon className="h-10 w-10 stroke-1 text-orange-600" aria-hidden />
      <p className="max-w-[213px] text-center text-xl font-bold tracking-[-0.6px] text-foreground">
        {title}
      </p>
    </div>
  );
}
