import { digitsOnly } from "../convert/number";
import type { BankInfo, BankLookup } from "./types";

function normalizeDigits(value: string | number): string {
  return digitsOnly(String(value));
}

function normalizeSheba(value: string): string {
  return value.replace(/\s/g, "").toUpperCase();
}

function lookupShebaCode(lookup: BankLookup, code: string): BankInfo | null {
  const directMatch = lookup.byShebaCode.get(code);
  if (directMatch) return directMatch;

  const paddedCode = code.padStart(3, "0");
  return lookup.byShebaCode.get(paddedCode) ?? null;
}

/**
 * Resolve bank metadata from a card number using the first 6 digits (BIN prefix).
 */
export function getBankFromCardNumber(
  cardNumber: string | number | undefined,
  lookup: BankLookup
): BankInfo | null {
  if (cardNumber == null || cardNumber === "") return null;

  const digits = normalizeDigits(cardNumber);
  if (digits.length < 6) return null;

  return lookup.byCardPrefix.get(digits.slice(0, 6)) ?? null;
}

/**
 * Resolve bank metadata from a Sheba (IBAN) number.
 * Expects IR + 24 digits; bank code is extracted after the 2 check digits.
 */
export function getBankFromShebaNumber(
  shebaNumber: string | undefined,
  lookup: BankLookup
): BankInfo | null {
  if (!shebaNumber) return null;

  const normalized = normalizeSheba(shebaNumber);
  const digits = digitsOnly(normalized.replace(/^IR/i, ""));
  if (digits.length < 3) return null;

  const shebaBankCode = digits.slice(0, 3);
  return lookupShebaCode(lookup, shebaBankCode);
}

/**
 * Resolve bank metadata from either a card number or Sheba number.
 */
export function getBankFromAccountNumber(
  accountNumber: string | undefined,
  lookup: BankLookup
): BankInfo | null {
  if (!accountNumber) return null;

  const normalized = normalizeSheba(accountNumber);
  if (/^IR/i.test(normalized)) {
    return getBankFromShebaNumber(normalized, lookup);
  }

  const digits = normalizeDigits(normalized);
  if (digits.length >= 6 && digits.length <= 16) {
    return getBankFromCardNumber(digits, lookup);
  }

  if (digits.length >= 5) {
    return getBankFromShebaNumber(digits, lookup);
  }

  return null;
}
