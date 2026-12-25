import { type FeatureOutputDTOBadgeVariant } from "@narbit/data";
import type { FeatureKey } from "./feature-keys";

/** Client-side display type, mapped from the wire enum in `map-features.ts`. */
export type FeatureDisplayType = "VISIBLE" | "DISABLED" | "HIDDEN";

export interface FeatureState {
  displayType: FeatureDisplayType;
  /**
   * Localized display name from the API (e.g. "واریز ریالی"), used in UI copy
   * such as the Forbidden page. Absent on the fail-open synthetic state for
   * keys missing from the response.
   */
  name?: string;
  /** Localized badge text from the API (`badge_lable`), rendered verbatim. */
  badge?: { text: string; variant: FeatureOutputDTOBadgeVariant };
}

export type FeatureStates = Partial<Record<FeatureKey, FeatureState>>;
