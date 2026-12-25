const STORAGE_KEY = "narbit.panel.gift-card-region";
export const DEFAULT_GIFT_CARD_REGION = "US";

/** Locale region subtags we sell in, e.g. `de-DE` → `DE`, `en-GB` → `GB`. */
function regionFromLocales(supported: ReadonlySet<string>): string | null {
  if (typeof navigator === "undefined") return null;
  for (const locale of navigator.languages ?? [navigator.language]) {
    const sub = locale.split("-")[1]?.toUpperCase();
    if (sub && supported.has(sub)) return sub;
  }
  return null;
}

/**
 * Store region: last choice → browser locale → US. Persian locales carry no
 * sellable region, so most users land on US until they pick one.
 */
export function detectGiftCardRegion(supported: ReadonlySet<string>): string {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && supported.has(saved)) return saved;
  } catch {
    // storage unavailable
  }
  if (supported.has(DEFAULT_GIFT_CARD_REGION)) {
    return regionFromLocales(supported) ?? DEFAULT_GIFT_CARD_REGION;
  }
  const [first] = supported;
  return regionFromLocales(supported) ?? first ?? DEFAULT_GIFT_CARD_REGION;
}

export function rememberGiftCardRegion(code: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // preference only
  }
}
