"use client";

/**
 * Feature Button Component
 * uikit `Button` driven by a feature toggle. For navigation-styled menu items
 * use `FeatureLink`; `asChild` is intentionally not supported so the DISABLED
 * state is always a real, inert `<button disabled>`.
 *
 * - HIDDEN → not rendered.
 * - DISABLED → `disabled` + `aria-disabled`, click handlers suppressed, and
 *   the API badge (if any) rendered after the label with logical spacing.
 * - VISIBLE → a regular Button.
 */

import React from "react";
import { Button, type ButtonProps } from "@narbit/uikit";
import type { FeatureKey } from "@/lib/features";
import { FeatureGate } from "./feature-gate";

interface FeatureButtonProps extends Omit<ButtonProps, "asChild"> {
  feature: FeatureKey;
}

export function FeatureButton({
  feature,
  children,
  onClick,
  disabled,
  ...props
}: FeatureButtonProps) {
  return (
    <FeatureGate feature={feature}>
      {({ displayType }) => {
        switch (displayType) {
          case "VISIBLE":
            return (
              <Button onClick={onClick} disabled={disabled} {...props}>
                {children}
              </Button>
            );
          case "DISABLED":
            return (
              <Button disabled aria-disabled {...props}>
                {children}
              </Button>
            );
          default: {
            const unexpected: never = displayType;
            throw new Error(
              `Unhandled feature display type: ${String(unexpected)}`
            );
          }
        }
      }}
    </FeatureGate>
  );
}
