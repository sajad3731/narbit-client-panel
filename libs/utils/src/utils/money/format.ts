import type { Irt, MoneyInput, Rial } from "./types";
import { toDecimal } from "./decimal";
import {
  convertPersianNumberToEnglishNumber,
  persianNumbers,
} from "../convert/number";

export interface FormatMoneyOptions {
  locale?: "fa-IR" | "en-US";
  maximumFractionDigits?: number;
  minimumFractionDigits?: number;
  showSign?: boolean;
  fallback?: string;
}

const DEFAULT_FALLBACK = "۰";

function formatDecimal(
  value: MoneyInput | null | undefined,
  opts: FormatMoneyOptions
): string {
  if (value == null || value === "") return opts.fallback ?? DEFAULT_FALLBACK;
  const d = toDecimal(value);
  if (!d.isFinite()) return opts.fallback ?? DEFAULT_FALLBACK;

  const locale = opts.locale ?? "fa-IR";
  const minFrac = opts.minimumFractionDigits ?? 0;
  const maxFrac = opts.maximumFractionDigits ?? 0;
  const useGrouping = true;

  const fixed = d.toFixed(maxFrac);
  let formatted: string;
  if (Number.isFinite(Number(fixed)) && d.abs().lt("1e15")) {
    // Pass the decimal string, not a number: Intl formats a numeric string
    // exactly (ES2023), while a float keeps ~16 significant digits, so
    // 1.123456789012345678 printed as 1.1234567890123457. An engine without
    // string support converts it to that same float, as before.
    formatted = new Intl.NumberFormat(locale, {
      maximumFractionDigits: maxFrac,
      minimumFractionDigits: minFrac,
      useGrouping,
    }).format(fixed as unknown as number);
    // fa-IR uses U+066B (٫); normalize to ASCII period for display consistency.
    if (locale === "fa-IR") {
      formatted = formatted.replace(/\u066B/g, ".");
    }
  } else {
    // Fall back to manual grouping when the value exceeds JS number precision.
    formatted = groupAndLocalize(d.toFixed(maxFrac), locale);
  }

  if (opts.showSign && d.gt(0)) {
    return `+${formatted}`;
  }
  return formatted;
}

function groupAndLocalize(
  numericString: string,
  locale: "fa-IR" | "en-US"
): string {
  const isNeg = numericString.startsWith("-");
  const unsigned = isNeg ? numericString.slice(1) : numericString;
  const [intPart, fracPart] = unsigned.split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  let out = fracPart ? `${grouped}.${fracPart}` : grouped;
  if (locale === "fa-IR") {
    out = out
      .split("")
      .map((c) => {
        if (c >= "0" && c <= "9") return persianNumbers[Number(c)];
        if (c === ",") return "٬";
        // Keep ASCII period instead of Persian decimal separator (U+066B).
        if (c === ".") return ".";
        return c;
      })
      .join("");
  }
  return (isNeg ? "-" : "") + out;
}

export function formatIrt(
  value: Irt | MoneyInput | null | undefined,
  opts: FormatMoneyOptions = {}
): string {
  return formatDecimal(value, opts);
}

export function formatRial(
  value: Rial | MoneyInput | null | undefined,
  opts: FormatMoneyOptions = {}
): string {
  return formatDecimal(value, opts);
}

export function parseIrt(input: string | null | undefined): Irt {
  if (input == null) return "0" as Irt;
  const englishDigits = convertPersianNumberToEnglishNumber(String(input));
  const cleaned = englishDigits.replace(/[\s,٬]/g, "").replace(/٫/g, ".");
  if (cleaned === "" || cleaned === "-" || cleaned === "+") return "0" as Irt;
  const d = toDecimal(cleaned);
  if (!d.isFinite()) return "0" as Irt;
  return d.toFixed() as Irt;
}
