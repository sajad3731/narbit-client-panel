"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";

import { cn } from "../../lib/utils";

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
>(({ className, value, max = 100, ...props }, ref) => {
  const safeMax = typeof max === "number" && max > 0 ? max : 100;
  const safeValue = typeof value === "number" ? value : 0;
  const percentage = Math.min(100, Math.max(0, (safeValue / safeMax) * 100));

  return (
    <ProgressPrimitive.Root
      ref={ref}
      className={cn(
        "h-4 relative w-full overflow-hidden rounded-full bg-secondary",
        className
      )}
      {...props}
      value={safeValue}
      max={safeMax}
    >
      <ProgressPrimitive.Indicator
        className="bg-orange-600 h-full w-full flex-1 transition-all"
        style={{ transform: `translateX(-${100 - percentage}%)` }}
      />
    </ProgressPrimitive.Root>
  );
});
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
