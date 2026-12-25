import { digitsOnly } from "../convert/number";
import type {
  BankConfigEntry,
  BankConfigSource,
  BankInfo,
  BankLookup,
} from "./types";

function toBankInfo(entry: BankConfigEntry): BankInfo {
  return {
    code: entry.code,
    englishName: entry.englishName,
    persianName: entry.persianName,
    logoUrl: entry.logoUrl,
  };
}

export function createBankLookup(entries: BankConfigEntry[]): BankLookup {
  const byCardPrefix = new Map<string, BankInfo>();
  const byShebaCode = new Map<string, BankInfo>();

  for (const entry of entries) {
    const bankInfo = toBankInfo(entry);

    for (const prefix of entry.cardPrefixes) {
      const normalizedPrefix = digitsOnly(prefix);
      if (normalizedPrefix.length === 6) {
        byCardPrefix.set(normalizedPrefix, bankInfo);
      }
    }

    for (const shebaCode of entry.shebaCodes) {
      const normalizedCode = digitsOnly(shebaCode);
      if (normalizedCode) {
        byShebaCode.set(normalizedCode, bankInfo);
      }
    }
  }

  return { byCardPrefix, byShebaCode };
}

export function createBankLookupFromConfig(
  config: Record<string, BankConfigSource>
): BankLookup {
  const entries: BankConfigEntry[] = Object.values(config).map((bank) => ({
    code: bank.code,
    englishName: bank.english_name,
    persianName: bank.persian_name,
    logoUrl: bank.logo_url,
    cardPrefixes: bank.card_prefix.filter(
      (prefix): prefix is string => prefix != null
    ),
    shebaCodes: bank.sheba_code ?? [],
  }));

  return createBankLookup(entries);
}
