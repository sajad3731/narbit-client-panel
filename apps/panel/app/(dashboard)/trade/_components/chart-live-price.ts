import { decimalize } from "@narbit/utils";

/** A missing, non-numeric or non-positive price is no live price. */
export function toLivePrice(
  value: string | null | undefined
): string | undefined {
  if (value == null || value === "") return undefined;
  try {
    const parsed = decimalize(value);
    return parsed.isFinite() && parsed.greaterThan(0) ? value : undefined;
  } catch {
    return undefined;
  }
}
