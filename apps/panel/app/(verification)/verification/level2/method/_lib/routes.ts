export const DEFAULT_NATIONAL_CARD_ROUTE =
  "/verification/level2/method/default/national-card";
export const SMART_NATIONAL_CARD_ROUTE =
  "/verification/level2/method/smart/national-card";
export const SMART_VIDEO_ROUTE = "/verification/level2/method/smart/video";
export const DEFAULT_PERSONAL_IMAGE_ROUTE =
  "/verification/level2/method/default/personal-image";

export type Level2MethodType = "DEFAULT" | "SMART";

/** Next route after postal is complete (already has address). */
export function nextRouteAfterPostal(
  methodType: Level2MethodType,
  nationalCardSerialNumber: string | null | undefined
): string {
  if (methodType === "SMART") {
    if (nationalCardSerialNumber) return SMART_VIDEO_ROUTE;
    return SMART_NATIONAL_CARD_ROUTE;
  }
  return DEFAULT_NATIONAL_CARD_ROUTE;
}
