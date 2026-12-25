"use client";

import React from "react";
import { Alert, AlertDescription, cn } from "@narbit/uikit";
import { CircleAlert, Info, TriangleAlert } from "lucide-react";

export type PasskeyNoticeTone = "info" | "warning" | "error";

const TONES: Record<
  PasskeyNoticeTone,
  {
    variant: "info" | "warning" | "destructive";
    icon: React.ComponentType<{ className?: string }>;
    className: string;
  }
> = {
  // The uikit tints are 500-weight text, under 4.5:1 on a light surface; the
  // passkey notices carry whole sentences, so they use the 700 weights.
  info: {
    variant: "info",
    icon: Info,
    className:
      "border-blue-500/40 bg-blue-500/5 text-blue-700 dark:border-blue-400/40 dark:text-blue-300",
  },
  warning: {
    variant: "warning",
    icon: TriangleAlert,
    className:
      "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 [&>svg]:text-amber-600",
  },
  error: {
    variant: "destructive",
    icon: CircleAlert,
    className: "bg-destructive/5",
  },
};

interface PasskeyNoticeProps {
  tone: PasskeyNoticeTone;
  children: React.ReactNode;
  className?: string;
}

/** Inline outcome message in the passkey page and sheets. */
export function PasskeyNotice({
  tone,
  children,
  className,
}: PasskeyNoticeProps) {
  const { variant, icon: Icon, className: toneClassName } = TONES[tone];
  return (
    <Alert
      dir="rtl"
      variant={variant}
      className={cn("rounded-xl", toneClassName, className)}
    >
      <Icon className="h-4 w-4" aria-hidden />
      <AlertDescription className="text-xs leading-5">
        {children}
      </AlertDescription>
    </Alert>
  );
}
