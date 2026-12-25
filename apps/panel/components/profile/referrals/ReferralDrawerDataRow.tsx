import { Skeleton } from "@narbit/uikit";
import { type ReactNode } from "react";

export function ReferralDrawerDataRow({
  title,
  children,
  isLoading,
  skeleton,
}: {
  title: string;
  children: ReactNode;
  isLoading?: boolean;
  /** Overrides the default text-sized placeholder (e.g. for the switch row). */
  skeleton?: ReactNode;
}) {
  return (
    <div className="flex w-full items-center justify-between border-b border-muted py-3 last:border-none">
      <div className="text-sm font-normal text-muted-foreground">{title}</div>
      {isLoading ? (skeleton ?? <Skeleton className="h-4 w-20" />) : children}
    </div>
  );
}
