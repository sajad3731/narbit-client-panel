import {
  FeatureBadgeVariantType,
  type FeatureOutputDTOBadgeVariant,
} from "@narbit/data";
import type { BadgeProps } from "@narbit/uikit";

type BadgeVariant = NonNullable<BadgeProps["variant"]>;

/**
 * Maps the backend badge-variant token to a uikit `Badge` variant. A null /
 * unknown token falls back to `secondary` (the neutral chip tint). Exhaustive
 * over the wire enum with a `never` default.
 */
export function mapBadgeVariant(
  variant: FeatureOutputDTOBadgeVariant | undefined
): BadgeVariant {
  switch (variant) {
    case FeatureBadgeVariantType.DEFAULT:
      return "default";
    case FeatureBadgeVariantType.PRIMARY:
      return "primary";
    case FeatureBadgeVariantType.SECONDARY:
      return "secondary";
    case FeatureBadgeVariantType.SUCCESS:
      return "success";
    case FeatureBadgeVariantType.WARNING:
      return "warning";
    case FeatureBadgeVariantType.DANGER:
      return "danger";
    case FeatureBadgeVariantType.INFO:
      return "info";
    case null:
    case undefined:
      return "secondary";
    default: {
      const unexpected: never = variant;
      void unexpected;
      return "secondary";
    }
  }
}
