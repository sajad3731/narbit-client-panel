import {
  FeatureDisplayType as WireFeatureDisplayType,
  type FeatureOutputDTO,
  type apiRouterTypeUSERGetUserFeaturesResponseSuccess,
} from "@narbit/data";
import { isFeatureKey } from "./feature-keys";
import type {
  FeatureDisplayType,
  FeatureState,
  FeatureStates,
} from "./feature-types";

const reportedUnknownDisplayTypes = new Set<string>();

function reportUnknownDisplayTypeOnce(value: string): void {
  if (reportedUnknownDisplayTypes.has(value)) return;
  reportedUnknownDisplayTypes.add(value);
  // Sentry.captureMessage(
  //   `Unknown feature display_type "${value}" — treated as VISIBLE`
  // );
}

/** Wire enum → client model: SHOW → VISIBLE, DISABLE → DISABLED, HIDDEN → HIDDEN. */
export function mapDisplayType(
  wire: WireFeatureDisplayType
): FeatureDisplayType {
  switch (wire) {
    case WireFeatureDisplayType.VISIBLE:
      return "VISIBLE";
    case WireFeatureDisplayType.DISABLED:
      return "DISABLED";
    case WireFeatureDisplayType.HIDDEN:
      return "HIDDEN";
    default: {
      // Compile-time exhaustiveness guard; at runtime this is the path for
      // wire values newer than this client. Fail open — the backend stays the
      // enforcement layer.
      const unexpected: never = wire;
      reportUnknownDisplayTypeOnce(String(unexpected));
      return "VISIBLE";
    }
  }
}

function mapFeatureState(dto: FeatureOutputDTO): FeatureState {
  const state: FeatureState = {
    displayType: mapDisplayType(dto.display_type),
    name: dto.name,
  };
  if (dto.badge_label) {
    state.badge = { text: dto.badge_label, variant: dto.badge_variant ?? null };
  }
  return state;
}

/**
 * Maps the raw features response (a dict keyed by SCREAMING_SNAKE_CASE
 * feature key) into the client model. Keys this client doesn't know are
 * ignored (forward-compatible); keys absent from the response are simply not
 * present here and fail open to VISIBLE in `useFeature`.
 */
export function mapFeaturesResponse(
  response: apiRouterTypeUSERGetUserFeaturesResponseSuccess
): FeatureStates {
  const states: FeatureStates = {};
  for (const [key, dto] of Object.entries(response.data)) {
    if (!isFeatureKey(key)) continue;
    states[key] = mapFeatureState(dto);
  }
  return states;
}
