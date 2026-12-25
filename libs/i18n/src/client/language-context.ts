"use client";

import { createContext } from "react";
import type {
  Locale,
  Direction,
  Dictionary,
  TranslateFunction,
} from "../types";
import { defaultLocale, getDirection, getFontFamily } from "../config";

export interface LanguageContextValue {
  /** Current active locale */
  locale: Locale;
  /** Text direction (ltr/rtl) */
  direction: Direction;
  /** CSS font family variable for current locale */
  fontFamily: string;
  /** Change the active language */
  changeLanguage: (locale: Locale) => void;
  /** Translation function */
  t: TranslateFunction;
  /** Raw dictionary object */
  dictionary: Dictionary;
  /** Whether running on client */
  isClient: boolean;
}

/**
 * Simple translation function that handles nested keys and interpolation
 */
export function createTranslateFunction(
  dictionary: Dictionary
): TranslateFunction {
  return (key: string, params?: Record<string, string | number>): string => {
    // Handle nested keys like "nav.home"
    const keys = key.split(".");
    let value: unknown = dictionary;

    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = (value as Record<string, unknown>)[k];
      } else {
        // Key not found, return the key itself
        return key;
      }
    }

    if (typeof value !== "string") {
      return key;
    }

    // Handle interpolation: "Hello, {{name}}" -> "Hello, John"
    if (params) {
      return value.replace(/\{\{(\w+)\}\}/g, (_, paramKey) => {
        return params[paramKey]?.toString() ?? `{{${paramKey}}}`;
      });
    }

    return value;
  };
}

const defaultDictionary: Dictionary = {};

export const LanguageContext = createContext<LanguageContextValue>({
  locale: defaultLocale,
  direction: getDirection(defaultLocale),
  fontFamily: getFontFamily(defaultLocale),
  changeLanguage: () => {},
  t: (key) => key,
  dictionary: defaultDictionary,
  isClient: false,
});
