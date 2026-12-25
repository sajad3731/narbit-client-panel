import { convertPersianNumberToEnglishNumber } from "@narbit/utils";

export function normalizeAmountInput(raw: string, maxDecimals: number): string {
  const normalized = convertPersianNumberToEnglishNumber(raw)
    .replace(/[٫]/g, ".")
    .replace(/,/g, "")
    .replace(/[^\d.]/g, "");
  if (!normalized) return "";

  const hasTrailingDot = normalized.endsWith(".");
  const [intRaw = "", ...fractionParts] = normalized.split(".");
  const intPart = intRaw.replace(/^0+(?=\d)/, "");

  let result = "";
  if (!fractionParts.length) {
    result = hasTrailingDot && maxDecimals > 0 ? `${intPart || "0"}.` : intPart;
    return result;
  }
  if (maxDecimals <= 0) {
    result = intPart;
    return result;
  }

  const fraction = fractionParts.join("").slice(0, maxDecimals);
  if (!fraction) {
    result = hasTrailingDot ? `${intPart || "0"}.` : intPart;
    return result;
  }

  result = `${intPart || "0"}.${fraction}`;
  return result;
}
