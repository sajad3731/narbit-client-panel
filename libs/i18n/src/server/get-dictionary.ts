import type { Locale, Namespace, Dictionary } from "../types";
import { isValidLocale, defaultLocale, namespaceParts } from "../config";

/**
 * Dictionary cache to avoid re-importing on every request
 */
const dictionaryCache = new Map<string, Dictionary>();

/**
 * Import a single dictionary file
 */
async function importDictionary(
  locale: Locale,
  namespace: Namespace
): Promise<Dictionary> {
  const cacheKey = `${locale}:${namespace}`;

  if (dictionaryCache.has(cacheKey)) {
    return dictionaryCache.get(cacheKey)!;
  }

  try {
    // Dynamic import with the correct path
    // Note: Apps need to configure their bundler to resolve these paths
    const parts = namespaceParts[namespace];
    const resolved = parts
      ? await importSplitNamespace(locale, namespace, parts)
      : await (async () => {
          const dict = await import(
            `../../locales/${locale}/${namespace}.json`
          );
          return (dict.default || dict) as Dictionary;
        })();
    dictionaryCache.set(cacheKey, resolved);
    return resolved;
  } catch (error) {
    console.warn(
      `Dictionary not found: ${locale}/${namespace}.json`,
      error instanceof Error ? error.message : error
    );
    return {};
  }
}

/**
 * Reassemble a namespace that is stored as one file per top-level key.
 */
async function importSplitNamespace(
  locale: Locale,
  namespace: Namespace,
  parts: readonly string[]
): Promise<Dictionary> {
  const entries = await Promise.all(
    parts.map(async (part) => {
      const mod = await import(
        `../../locales/${locale}/${namespace}/${part}.json`
      );
      return [part, mod.default || mod] as const;
    })
  );
  return Object.fromEntries(entries);
}

/**
 * Merge multiple dictionaries into one
 */
function mergeDictionaries(dictionaries: Dictionary[]): Dictionary {
  return dictionaries.reduce((merged, dict) => {
    return { ...merged, ...dict };
  }, {});
}

/**
 * Get dictionary for a specific locale and namespace
 *
 * @example
 * ```ts
 * const dict = await getDictionary("fa", "common");
 * ```
 */
export async function getDictionary(
  locale: string,
  namespace: Namespace
): Promise<Dictionary> {
  const validLocale = isValidLocale(locale) ? locale : defaultLocale;
  return importDictionary(validLocale, namespace);
}

/**
 * Get merged dictionary for multiple namespaces
 *
 * @example
 * ```ts
 * // In a Next.js page
 * const dict = await getDictionaryForNamespaces("fa", ["common", "landing"]);
 * ```
 */
export async function getDictionaryForNamespaces(
  locale: string,
  namespaces: Namespace[]
): Promise<Dictionary> {
  const validLocale = isValidLocale(locale) ? locale : defaultLocale;

  const dictionaries = await Promise.all(
    namespaces.map((ns) => importDictionary(validLocale, ns))
  );

  return mergeDictionaries(dictionaries);
}

/**
 * Clear dictionary cache (useful for development hot reload)
 */
export function clearDictionaryCache(): void {
  dictionaryCache.clear();
}
