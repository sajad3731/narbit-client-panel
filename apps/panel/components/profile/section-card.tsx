"use client";

import React from "react";
import { cn } from "@narbit/uikit";

interface SectionCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Padded variant adds standard p-4 content padding. */
  padded?: boolean;
}

/**
 * Rounded-2xl surface used across security, banks, and verifications pages.
 */
export const SectionCard = React.forwardRef<HTMLDivElement, SectionCardProps>(
  function SectionCard({ className, padded = true, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn("text-card-foreground", padded && "p-4", className)}
        {...props}
      />
    );
  }
);
