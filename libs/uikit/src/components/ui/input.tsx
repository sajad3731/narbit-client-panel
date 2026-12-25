import * as React from "react";

import { cn } from "../../lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, lang, dir, ...props }, ref) => {
    // Password inputs: default to English keyboard (lang + dir) for consistent behavior
    const isPassword = type === "password";
    const inputLang = lang ?? (isPassword ? "en" : undefined);
    const inputDir = dir ?? (isPassword ? "ltr" : undefined);

    return (
      <input
        type={type}
        lang={inputLang}
        dir={inputDir}
        className={cn(
          "h-10 rounded-md px-3 py-2 text-base file:text-sm file:font-medium md:text-sm flex w-full border border-input bg-background ring-offset-background file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
