import { KYCLevelType } from "@narbit/data";

/**
 * Base paths for the 3D level artwork. Render them with ThemedImage, which
 * resolves each to its `light/` or `dark/` variant.
 */
export const KYC_LEVEL_IMAGES: Record<KYCLevelType, string> = {
  [KYCLevelType.ZEROTH]: "/assets/images/verification/levels/level-basic.webp",
  [KYCLevelType.BASIC]: "/assets/images/verification/levels/level-basic.webp",
  [KYCLevelType.ONE]: "/assets/images/verification/levels/level-one.webp",
  [KYCLevelType.TWO]: "/assets/images/verification/levels/level-two.webp",
  [KYCLevelType.VIP]: "/assets/images/verification/levels/level-vip.webp",
  [KYCLevelType.LEGAL]: "/assets/images/verification/levels/level-legal.webp",
};

/** VIP/legal artwork sits on a cool light instead of the orange one. */
export const getLevelGlowClassName = (level: KYCLevelType | undefined) =>
  level === KYCLevelType.VIP || level === KYCLevelType.LEGAL
    ? "bg-[#231F65]!"
    : undefined;
