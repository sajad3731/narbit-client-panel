/**
 * Supported locales in the application
 */
export type Locale = "en" | "fa";

/**
 * Text direction for each locale
 */
export type Direction = "ltr" | "rtl";

/**
 * Language configuration object
 */
export interface LanguageConfig {
  code: Locale;
  name: string;
  nativeName: string;
  direction: Direction;
  fontFamily: string;
  dateLocale: string;
}

/**
 * Available translation namespaces
 * - common: Shared translations across all apps
 * - panel: User panel specific translations
 * - landing: Landing page specific translations
 */
export type Namespace = "common" | "panel" | "landing";

/**
 * Dictionary type for translations
 */
export type Dictionary = Record<string, string | Record<string, unknown>>;

/**
 * Translation function type
 */
export type TranslateFunction = (
  key: string,
  params?: Record<string, string | number>
) => string;

/**
 * Language context value
 */
export interface LanguageContextValue {
  locale: Locale;
  direction: Direction;
  fontFamily: string;
  changeLanguage: (locale: Locale) => void;
  t: TranslateFunction;
}

/**
 * Cookie options for persisting language preference
 */
export interface CookieOptions {
  name: string;
  maxAge: number;
  path: string;
  sameSite: "strict" | "lax" | "none";
  secure: boolean;
}

/**
 * i18n configuration options
 */
export interface I18nConfig {
  defaultLocale: Locale;
  locales: readonly Locale[];
  localePrefix: "always" | "as-needed" | "never";
  cookieOptions: CookieOptions;
}
