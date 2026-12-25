import * as React from "react";
import { cn } from "../../lib/utils";

export type ContentFadeProps = {
  /** When true, shows `skeleton`; when false, cross-fades to `children`. */
  isLoading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

/**
 * Cross-fades skeleton ↔ live content via stacked grid cells + opacity.
 * Both layers occupy the same slot so the taller shell wins (CLS-safe when
 * skeleton and live shells share matching min-heights).
 */
function ContentFade({
  isLoading,
  skeleton,
  children,
  className,
}: ContentFadeProps) {
  return (
    <div className={cn("grid w-full", className)}>
      <div
        className={cn(
          "ease-out col-start-1 row-start-1 transition-opacity duration-200",
          isLoading ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        aria-hidden={!isLoading}
      >
        {skeleton}
      </div>
      <div
        className={cn(
          "ease-out col-start-1 row-start-1 transition-opacity duration-200",
          isLoading ? "pointer-events-none opacity-0" : "opacity-100"
        )}
        aria-hidden={isLoading}
      >
        {children}
      </div>
    </div>
  );
}

export { ContentFade };
