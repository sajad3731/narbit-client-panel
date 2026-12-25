"use client";

/**
 * What sits behind the browser's passkey sheet while it is up, like
 * `BiometricScanView` does for the native prompt. Finishing (the sheet has
 * closed, the server is saving) keeps the same view with a different line so
 * the sheet does not jump between the two.
 */

import React from "react";
import { Fingerprint } from "lucide-react";
import { passkeyMessages as m } from "@/lib/passkey";

interface PasskeyPromptViewProps {
  isFinishing: boolean;
}

export function PasskeyPromptView({ isFinishing }: PasskeyPromptViewProps) {
  return (
    <div
      className="flex flex-col items-center gap-4 py-10 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="relative flex size-20 items-center justify-center">
        <span
          className="absolute inset-0 animate-pulse rounded-full bg-orange-500/10 motion-reduce:animate-none"
          aria-hidden
        />
        <span className="relative flex size-14 items-center justify-center rounded-full bg-orange-500/15">
          <Fingerprint
            className="size-8 text-orange-600"
            strokeWidth={1.5}
            aria-hidden
          />
        </span>
      </div>
      <p className="max-w-[240px] text-lg font-bold tracking-[-0.4px] text-foreground">
        {m.enroll.promptTitle}
      </p>
      <p className="max-w-[260px] text-xs leading-5 text-muted-foreground">
        {isFinishing ? m.enroll.finishing : m.enroll.promptHint}
      </p>
    </div>
  );
}
