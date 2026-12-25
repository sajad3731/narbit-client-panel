import * as React from "react";
import { cn } from "../../lib/utils";
import { BRAND_LOGOS, type BrandLogoKey } from "../../brand-logos";

export interface BrandLogoProps extends React.SVGProps<SVGSVGElement> {
  brand: BrandLogoKey;
  /** `currentColor` (default) to inherit text color, or `brand` for the official color. */
  tone?: "current" | "brand";
}

/**
 * Third-party brand mark from simple-icons (CC0). Used only to identify the
 * product being sold (gift cards, payment networks). Decorative by default;
 * pass `aria-label` + `role="img"` when the logo is the only label.
 */
export function BrandLogo({
  brand,
  tone = "current",
  className,
  ...props
}: BrandLogoProps) {
  const logo = BRAND_LOGOS[brand];
  return (
    <svg
      viewBox="0 0 24 24"
      fill={tone === "brand" ? logo.hex : "currentColor"}
      aria-hidden={props["aria-label"] ? undefined : true}
      className={cn("size-6 shrink-0", className)}
      {...props}
    >
      <path d={logo.path} />
    </svg>
  );
}

export function isBrandLogoKey(key: string): key is BrandLogoKey {
  return key in BRAND_LOGOS;
}

export { BRAND_LOGOS, type BrandLogoKey };
