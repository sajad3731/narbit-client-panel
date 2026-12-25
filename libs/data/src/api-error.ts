/**
 * Unified API error envelope — shared types, guard, and dispatch helpers.
 *
 * The envelope is NOT Orval-generated: the OpenAPI `*Detail` models omit
 * `display_type`, and the per-endpoint `responses=` declarations drift from the
 * codes the backend can actually raise (see `docs/API_ERRORS.md` §12). This file
 * is the single source of truth for the shape `customFetch` throws and for the
 * `display_type`-keyed dispatch every consumer (global toast wiring, form hooks)
 * routes through.
 *
 * Lives in `@narbit/data` so it is reusable across apps and co-located with the
 * single fetch path (`custom-fetch.ts`) that produces these errors.
 */

/**
 * How the backend wants an error surfaced. May be absent on the wire, in which
 * case it defaults to `TOAST` (per `docs/API_ERRORS.md` §0).
 */
export type ApiErrorDisplayType = "TOAST" | "ALERT" | "VALIDATION" | "ACTION";

/** Locales the envelope carries a message for. Structurally matches `@narbit/i18n`'s `Locale`. */
export type ApiErrorLocale = "en" | "fa";

/**
 * The structured `detail` object the backend attaches to domain errors.
 * Every field is optional because the backend can raise:
 * - bare framework errors (no code at all),
 * - 500 pydantic errors (a `detail` array, not this object),
 * - dynamic Jibit passthrough codes (a `code` not in any enum),
 * and the layer must handle all of them without throwing.
 */
export interface ApiErrorDetail {
  /** Stable error code identifier, e.g. `INVALID_CREDENTIALS`. */
  code?: string;
  /** Human message in English. */
  message_en?: string;
  /** Human message in Persian. */
  message_fa?: string;
  /**
   * Single human message, already localized by the backend. Newer backend
   * builds send this instead of `message_fa` / `message_en`.
   */
  message?: string;
  /** HTTP status the backend assigned this error. */
  http_status?: number;
  /** Desired surface. Absent → treat as `TOAST`. */
  display_type?: ApiErrorDisplayType;
  /** Field/argument the VALIDATION error targets, e.g. `national_code`. */
  argument?: string;
}

/**
 * The canonical error envelope thrown by `customFetch` on a non-2xx response.
 * `status` is attached by `customFetch` so 401 reconciliation can run even when
 * `detail` is absent (bare/framework 401s).
 */
export interface ApiError {
  /** Top-level error code (mirrors `detail.code` when present). */
  error?: string;
  detail?: ApiErrorDetail | null;
  /** HTTP status attached by `customFetch` (not part of the backend body). */
  status?: number;
}

const KNOWN_DISPLAY_TYPES: readonly ApiErrorDisplayType[] = [
  "TOAST",
  "ALERT",
  "VALIDATION",
  "ACTION",
];

function isStructuredDetail(value: unknown): value is ApiErrorDetail {
  if (typeof value !== "object" || value === null) return false;
  const d = value as Record<string, unknown>;
  // A structured detail carries at least a string `code`; this excludes the
  // FastAPI default body (`detail` is a string) and pydantic 500s (`detail` is
  // an array), which both fall through to the generic fallback.
  return typeof d.code === "string";
}

/**
 * Narrowing guard for the canonical envelope. True only when a structured
 * `detail` (with a string `code`) is present — i.e. a backend domain error we
 * can dispatch on. Bare framework errors, pydantic 500s, and network failures
 * are intentionally NOT `ApiError`s and route to the generic fallback.
 */
export function isApiError(value: unknown): value is ApiError {
  return getApiErrorDetail(value) !== undefined;
}

/**
 * Resolve the structured `detail` from a thrown value. Tolerant of one layer of
 * `.data` nesting (Orval's `ErrorType<T>` shape) so consumers never have to
 * special-case it.
 */
export function getApiErrorDetail(value: unknown): ApiErrorDetail | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const v = value as { detail?: unknown; data?: { detail?: unknown } };
  if (isStructuredDetail(v.detail)) return v.detail;
  if (isStructuredDetail(v.data?.detail)) return v.data?.detail;
  return undefined;
}

/**
 * Best-effort HTTP status for a thrown value: the status `customFetch` attached,
 * else `detail.http_status`. Used for 401 reconciliation.
 */
export function getApiErrorStatus(value: unknown): number | undefined {
  if (typeof value === "object" && value !== null) {
    const top = (value as { status?: unknown }).status;
    if (typeof top === "number") return top;
    const nested = (value as { data?: { status?: unknown } }).data?.status;
    if (typeof nested === "number") return nested;
  }
  return getApiErrorDetail(value)?.http_status;
}

/**
 * Locale-aware message picker. Reads `message_fa`/`message_en` straight from the
 * envelope (NOT from i18n JSON), preferring the requested locale, then the
 * backend-localized `message`, then the other locale, then the caller-supplied
 * generic i18n string, then a built-in last-resort generic.
 */
export function getApiErrorMessage(
  error: unknown,
  locale: ApiErrorLocale,
  fallback?: string
): string {
  const detail = getApiErrorDetail(error);
  const message =
    locale === "fa"
      ? (detail?.message_fa ?? detail?.message ?? detail?.message_en)
      : (detail?.message_en ?? detail?.message ?? detail?.message_fa);
  return message ?? fallback ?? BUILTIN_GENERIC[locale];
}

/** Last-resort generic, only used when no envelope message and no i18n fallback is supplied. */
const BUILTIN_GENERIC: Record<ApiErrorLocale, string> = {
  fa: "خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید.",
  en: "An unexpected error occurred. Please try again.",
};

/**
 * Resolve the effective `display_type`. Defaults to `TOAST` when absent and for
 * any unknown/dynamic value, so new or Jibit-passthrough codes need no rewiring.
 */
export function resolveDisplayType(
  detail: ApiErrorDetail | undefined
): ApiErrorDisplayType {
  const dt = detail?.display_type;
  return dt && KNOWN_DISPLAY_TYPES.includes(dt) ? dt : "TOAST";
}

/**
 * Handler set for {@link dispatchApiError}. Keying on `display_type` (not on
 * individual codes) means the central dispatch is closed for modification: new
 * backend codes flow to the right handler automatically.
 */
export interface ApiErrorHandlers {
  /** `display_type: TOAST` — a structured error the user should see as a toast. */
  toast: (message: string, detail: ApiErrorDetail) => void;
  /** `display_type: ALERT` — render inside the originating form. */
  alert: (message: string, detail: ApiErrorDetail) => void;
  /** `display_type: VALIDATION` — attach to the relevant input(s). */
  validation: (message: string, detail: ApiErrorDetail) => void;
  /** `display_type: ACTION` — run a client action via the code registry. */
  action: (message: string, detail: ApiErrorDetail) => void;
  /**
   * Missing `detail`, non-2xx with no usable body, or network failure. Receives
   * only the generic message.
   */
  fallback: (message: string) => void;
}

/**
 * Central `display_type → handler` dispatcher. Pure: it resolves the message and
 * `display_type` and calls exactly one handler. The exhaustive `switch` with a
 * `never` default guarantees every display type is wired.
 */
export function dispatchApiError(
  error: unknown,
  locale: ApiErrorLocale,
  fallbackMessage: string,
  handlers: ApiErrorHandlers
): void {
  const detail = getApiErrorDetail(error);
  if (!detail) {
    // handlers.fallback(getApiErrorMessage(error, locale, fallbackMessage));
    console.error(error);
    return;
  }
  const message = getApiErrorMessage(error, locale, fallbackMessage);
  const displayType = resolveDisplayType(detail);
  switch (displayType) {
    case "TOAST":
      handlers.toast(message, detail);
      return;
    case "ALERT":
      handlers.alert(message, detail);
      return;
    case "VALIDATION":
      handlers.validation(message, detail);
      return;
    case "ACTION":
      handlers.action(message, detail);
      return;
    default: {
      const _exhaustive: never = displayType;
      handlers.fallback(fallbackMessage);
      return _exhaustive;
    }
  }
}
