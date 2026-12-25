import { type Namespace, type Dictionary } from "@narbit/i18n";

import faCommon from "../../../libs/i18n/locales/fa/common.json";
import faLanding from "../../../libs/i18n/locales/fa/landing.json";

/** The landing site is Persian-only; there is no locale to choose. */
const dictionaries: Record<string, Dictionary> = {
  common: faCommon,
  landing: faLanding,
};

/** Merged dictionary for the given namespaces. */
export async function getDictionary(
  namespaces: Namespace[] = ["common", "landing"]
): Promise<Dictionary> {
  return namespaces.reduce(
    (merged, ns) => ({ ...merged, ...(dictionaries[ns] || {}) }),
    {} as Dictionary
  );
}

/** Single namespace dictionary. */
export async function getNamespaceDictionary(
  namespace: Namespace
): Promise<Dictionary> {
  return dictionaries[namespace] || {};
}

export const interpolate = (str: string, vars: Record<string, string>) =>
  str?.replace(/{{(\w+)}}/g, (_, key) => vars[key] ?? key);
