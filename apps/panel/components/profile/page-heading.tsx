"use client";

import React from "react";
import { cn } from "@narbit/uikit";

interface PageHeadingProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Consistent page heading with icon + title (+ optional action on the side).
 */
export const PageHeading = React.memo(function PageHeading({
  icon: Icon,
  title,
  description,
  action,
  className,
}: PageHeadingProps) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="flex min-w-0 items-start gap-2">
        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div className="flex min-w-0 flex-col">
          <h1 className="truncate text-lg font-semibold text-foreground">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
});
