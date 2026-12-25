import { KYCLevelType } from "@narbit/data/model";

/**
 * Virtual cards (docs/visa-card-api.md) and gift card orders need KYC level
 * ONE or above.
 */
const LEVEL_ONE_OR_ABOVE: ReadonlySet<KYCLevelType> = new Set([
  KYCLevelType.ONE,
  KYCLevelType.TWO,
  KYCLevelType.LEGAL,
  KYCLevelType.VIP,
]);

export function isKycLevelOneOrAbove(level: KYCLevelType): boolean {
  return LEVEL_ONE_OR_ABOVE.has(level);
}
