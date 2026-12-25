"use client";

/**
 * Feature Link Component
 * The panel's standard nav item (`<Button asChild><Link …/></Button>`) driven
 * by a feature toggle.
 *
 * - HIDDEN → not rendered.
 * - DISABLED → non-interactive element: no `href`, `aria-disabled`, uikit
 *   disabled styling, click handlers suppressed, and the API badge (if any)
 *   rendered after the label with logical spacing.
 * - VISIBLE → `<Button asChild><Link href>…</Link></Button>`.
 */

import React from "react";
import Link from "next/link";
import { Button, type ButtonProps } from "@narbit/uikit";
import type { FeatureKey } from "@/lib/features";
import { FeatureGate } from "./feature-gate";
import { FeatureBadge } from "./feature-badge";

interface FeatureLinkProps extends Omit<ButtonProps, "asChild" | "disabled"> {
  feature: FeatureKey;
  href: string;
}

export function FeatureLink({
  feature,
  href,
  children,
  onClick,
  ...props
}: FeatureLinkProps) {
  return (
    <FeatureGate feature={feature}>
      {({ displayType, badge }) => {
        switch (displayType) {
          case "VISIBLE":
            return (
              <Button asChild onClick={onClick} {...props}>
                <Link href={href}>{children}</Link>
              </Button>
            );
          case "DISABLED":
            return (
              <Button disabled aria-disabled {...props}>
                {children}
                {badge ? <FeatureBadge badge={badge} /> : null}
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
