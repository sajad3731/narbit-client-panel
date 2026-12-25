"use client";

import { getApiErrorMessage } from "@narbit/data";

/**
 * @deprecated Prefer `getApiErrorMessage(error, locale, fallback)` from
 * `@narbit/data` (locale-aware) or `useApiFormError` for form-scoped handling.
 * Retained as a thin, locale-fixed (`fa`) shim so existing call sites keep
 * working while migrating onto the unified layer.
 */
export function extractApiErrorMessage(
  error: unknown,
  fallback: string
): string {
  return getApiErrorMessage(error, "fa", fallback);
}
