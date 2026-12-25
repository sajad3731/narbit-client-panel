// Types
export type {
  Locale,
  Direction,
  LanguageConfig,
  Namespace,
  Dictionary,
  TranslateFunction,
  LanguageContextValue,
  CookieOptions,
  I18nConfig,
} from "./types";

// Configuration
export {
  locales,
  defaultLocale,
  languages,
  getDirection,
  getFontFamily,
  isRTL,
  isValidLocale,
  defaultCookieOptions,
  i18nConfig,
  namespaces,
  appNamespaces,
} from "./config";

// Re-export client hooks and components for convenience
export { useLanguage, LanguageProvider } from "./client";
export type { LanguageProviderProps } from "./client";
