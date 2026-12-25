/**
 * Panel is fa-only today (no LanguageProvider). Strings live in
 * `libs/i18n/locales/{fa,en}/panel/withdraw.json` under `crypto` — same seam
 * as deposit.crypto. Swap to `useTranslation()` when the provider lands.
 *
 * The `panel` namespace is split per top-level key so this route ships only
 * `withdraw`, not every panel namespace.
 */
import faWithdraw from "@narbit/i18n/locales/fa/panel/withdraw.json";

type CryptoMessages = (typeof faWithdraw)["crypto"];

export const messages: CryptoMessages = faWithdraw.crypto;

const KEY_PREFIX = "withdraw.crypto.";

/**
 * Resolves a fully-qualified panel key ("withdraw.crypto.steps.currency.title")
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
