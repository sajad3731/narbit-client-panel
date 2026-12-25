"use client";

import { useLanguage } from "./use-language";
import type { TranslateFunction, Locale, Direction } from "../types";

export interface UseTranslationReturn {
  /** Translation function */
  t: TranslateFunction;
  /** Current locale */
  locale: Locale;
  /** Text direction */
  direction: Direction;
}

/**
 * useTranslation - Simplified hook for translations only
 *
 * Use this when you only need the translation function without
 * language switching capabilities.
 *
 * @example
 * ```tsx
 * function Greeting() {
 *   const { t } = useTranslation();
 *   return <h1>{t("welcome")}</h1>;
 * }
 * ```
 */
export function useTranslation(): UseTranslationReturn {
  const { t, locale, direction } = useLanguage();
  return { t, locale, direction };
}
