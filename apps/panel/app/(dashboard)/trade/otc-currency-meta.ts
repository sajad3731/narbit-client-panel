const FAV_KEY = "narbit-otc-currency-favorites";

type CurrencyRowMeta = {
  nameFa: string;
  nameEn: string;
  color: string;
};

const CURRENCY_META_MAP: Record<string, CurrencyRowMeta> = {
  BTC: { nameFa: "بیت کوین", nameEn: "Bitcoin", color: "#F7931A" },
  ETH: { nameFa: "اتریوم", nameEn: "Ethereum", color: "#627EEA" },
  USDT: { nameFa: "تتر", nameEn: "Tether", color: "#26A17B" },
  USDC: { nameFa: "یو اس دی کوین", nameEn: "USD Coin", color: "#2775CA" },
  IRR: { nameFa: "ریال", nameEn: "Rial", color: "#6B7280" },
  TON: { nameFa: "تون کوین", nameEn: "Toncoin", color: "#0088CC" },
  TRX: { nameFa: "ترون", nameEn: "Tron", color: "#EF0027" },
  XRP: { nameFa: "ریپل", nameEn: "XRP", color: "#23292F" },
};

export function readFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(FAV_KEY);
    if (!raw) return [];
    const p = JSON.parse(raw) as unknown;
    return Array.isArray(p) ? p.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function writeFavorites(codes: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(codes));
  } catch {
    void 0;
  }
}

export function toggleFavorite(code: string) {
  const u = code.toUpperCase();
  const cur = new Set(readFavorites().map((c) => c.toUpperCase()));
  if (cur.has(u)) cur.delete(u);
  else cur.add(u);
  writeFavorites([...cur]);
}

export function isFavoriteCode(code: string) {
  const u = code.toUpperCase();
  return readFavorites()
    .map((c) => c.toUpperCase())
    .includes(u);
}

export function getCurrencyRowMeta(
  code: string | null | undefined
): CurrencyRowMeta {
  const normalizedCode =
    typeof code === "string" ? code.trim().toUpperCase() : "";
  const mapped = CURRENCY_META_MAP[normalizedCode];
  if (mapped) return mapped;

  const fallbackCode = normalizedCode || "UNKNOWN";
  return {
    nameFa: fallbackCode,
    nameEn: fallbackCode,
    color: "#737373",
  };
}
