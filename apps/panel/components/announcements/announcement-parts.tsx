"use client";

import { Button, cn, type AlertRtlVariant } from "@narbit/uikit";
import {
  type ResolvedAction,
  type ResolvedCommand,
} from "@/lib/announcements/commands";
import type { Announcement } from "@/lib/announcements/types";

interface VariantStyle {
  /** Modal icon colour. */
  icon: string;
  /** Alert-RTL type. It has no green or brand tint, so those read as default. */
  alert: AlertRtlVariant;
}

const VARIANT_STYLES: Record<string, VariantStyle> = {
  INFO: { icon: "text-blue-600 dark:text-blue-400", alert: "info" },
  SUCCESS: { icon: "text-green-600 dark:text-green-400", alert: "default" },
  WARNING: { icon: "text-amber-600 dark:text-amber-400", alert: "warning" },
  ERROR: { icon: "text-destructive", alert: "destructive" },
  PROMO: { icon: "text-primary", alert: "default" },
};

/** Unknown variants (a newer backend) render as INFO. */
export function variantStyle(
  variant: Announcement["variant_type"]
): VariantStyle {
  return VARIANT_STYLES[variant] ?? VARIANT_STYLES.INFO;
}

const STYLE_VARIANT = {
  PRIMARY: "default",
  SECONDARY: "outline",
  TEXT: "link",
} as const;

function buttonVariant(style: string) {
  return STYLE_VARIANT[style as keyof typeof STYLE_VARIANT] ?? "default";
}

interface AnnouncementActionButtonsProps {
  actions: readonly ResolvedAction[];
  onAction: (command: ResolvedCommand) => void;
  size?: "sm" | "default" | "lg";
  className?: string;
  buttonClassName?: string;
}

export function AnnouncementActionButtons({
  actions,
  onAction,
  size = "sm",
  className,
  buttonClassName,
}: AnnouncementActionButtonsProps) {
  if (!actions.length) return null;
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {actions.map(({ action, command }) => (
        <Button
          key={action.action_order}
          type="button"
          size={size}
          variant={buttonVariant(action.style_type)}
          className={buttonClassName}
          onClick={() => onAction(command)}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}
