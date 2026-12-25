/**
 * Panel is fa-only today (no LanguageProvider). Passkey strings live in
 * `libs/i18n/locales/{fa,en}/panel/profile.json` under `passkey` — same seam
 * as `app/(dashboard)/deposit/crypto/_data/messages.ts`. Shared by the
 * security menu, the passkeys page and the sign-in button, so it sits next to
 * the module rather than in one route. Swap to `useTranslation()` when the
 * provider lands.
 */
import faProfile from "@narbit/i18n/locales/fa/panel/profile.json";

export type PasskeyMessages = (typeof faProfile)["passkey"];

export const passkeyMessages: PasskeyMessages = faProfile.passkey;
