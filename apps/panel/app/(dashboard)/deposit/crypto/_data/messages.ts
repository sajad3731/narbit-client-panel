/**
 * Panel is fa-only today (no LanguageProvider). Strings live in
 * `libs/i18n/locales/{fa,en}/panel/deposit.json` under `crypto` — same seam
 * as `feature-forbidden`. Swap to `useTranslation()` when the provider lands.
 *
 * The `panel` namespace is split per top-level key so this route ships only
 * `deposit`, not every panel namespace.
 */
import faDeposit from "@narbit/i18n/locales/fa/panel/deposit.json";

type CryptoMessages = (typeof faDeposit)["crypto"];

export const messages: CryptoMessages = faDeposit.crypto;

const KEY_PREFIX = "deposit.crypto.";

/**
 * Resolves a fully-qualified panel key ("deposit.crypto.steps.currency.title")
 * against the loaded namespace. `_data/flow-config.ts` stores keys rather than
 * strings so the swap to `useTranslation()` is a one-line change here.
 */
export function t(key: string): string {
  const path = key.startsWith(KEY_PREFIX) ? key.slice(KEY_PREFIX.length) : key;
  const value = path
    .split(".")
    .reduce<unknown>(
      (acc, part) =>
        acc && typeof acc === "object"
          ? (acc as Record<string, unknown>)[part]
          : undefined,
      messages
    );
  return typeof value === "string" ? value : key;
}

export { interpolate } from "../../../_shared/crypto-flow";
