"use client";

import React from "react";
import { Copy } from "lucide-react";
import { cn } from "@narbit/uikit";

interface DecorativeBankCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * The orange "Bank Card" container used on the destination-info step.
 *
 * Re-creates the decorative ellipses + sweeping curves from Figma node 4091:14294
 * using pure SVG layered behind the content. Uses the orange brand palette so it
 * looks identical in light + dark modes.
 */
export function DecorativeBankCard({
  children,
  className,
}: DecorativeBankCardProps) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-2xl text-white",
        className
      )}
      style={{
        backgroundImage:
          "url('/assets/images/deposit/light/platform-bank-account-background.webp')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="relative z-10">{children}</div>
    </div>
  );
}

interface CopyableInfoRowProps {
  /** PostHog analytics id — see docs/ANALYTICS_IDS.md. */
  analyticsId?: string;
  label: string;
  value: string;
  onCopy?: () => void;
  copyable?: boolean;
}

export function CopyableInfoRow({
  label,
  value,
  onCopy,
  copyable = true,
  analyticsId,
}: CopyableInfoRowProps) {
  return (
    <div
      data-attr={analyticsId}
      id={analyticsId}
      onClick={() => {
        if (copyable && onCopy) {
          onCopy();
        }
      }}
      className={cn(
        "flex h-8 w-full items-center justify-between gap-2 rounded-lg bg-background/40 px-2 py-1.5 backdrop-blur-sm transition-colors",
        copyable && "cursor-pointer hover:bg-background/50"
      )}
    >
      <div className="flex shrink-0 items-center gap-2">
        {copyable ? (
          <button
            type="button"
            aria-label={`کپی ${label}`}
            onClick={(event) => {
              event.stopPropagation();
              onCopy?.();
            }}
            data-attr={analyticsId ? `${analyticsId}-icon` : undefined}
            id={analyticsId ? `${analyticsId}-icon` : undefined}
            className="inline-flex size-4 items-center justify-center text-foreground transition-opacity hover:opacity-70"
          >
            <Copy className="size-4" />
          </button>
        ) : null}
        <span className="text-xs font-medium text-foreground">{label}</span>
      </div>
      <p
        className={cn(
          "min-w-0 flex-1 truncate text-left text-xs text-foreground"
        )}
        dir="ltr"
      >
        {value}
      </p>
    </div>
  );
}
