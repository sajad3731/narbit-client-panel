import React from "react";
import { cn } from "@narbit/uikit";

export interface DetailRow {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Latin digits, left-to-right (money, order numbers, dates). */
  latin?: boolean;
  valueClassName?: string;
}

/** Label / value list used by the confirm sheet, order details and cancel. */
export function DetailRows({
  rows,
  className,
}: {
  rows: DetailRow[];
  className?: string;
}) {
  return (
    <dl className={cn("flex w-full flex-col gap-2 text-[13px]", className)}>
      {rows.map((row, i) => (
        <div key={i} className="flex items-center justify-between gap-4">
          <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
          <dd
            dir={row.latin ? "ltr" : undefined}
            className={cn(
              "min-w-0 truncate font-medium text-primary",
              row.latin && "gc-latin",
              row.valueClassName
            )}
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
