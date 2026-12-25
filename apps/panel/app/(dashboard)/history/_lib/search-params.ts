/**
 * URL schema for the history list.
 *
 * Every piece of list state (tab, category, page, filters, sort) lives in the
 * query string of the single `/history` route, so a list is shareable,
 * survives reloads and back/forward, and never needs a route per category.
 *
 * Parsing never throws: unknown or malformed values fall back to defaults.
 * Serializing omits defaults so the canonical URL stays short.
 */

export const HISTORY_PATH = "/history";

export const HISTORY_CATEGORIES = {
  trade: ["all", "buy", "sell", "manual"],
  deposit: ["fiat", "crypto", "internal"],
  withdraw: ["fiat", "crypto", "internal"],
} as const;

export type HistoryType = keyof typeof HISTORY_CATEGORIES;
export type HistoryCategory<T extends HistoryType = HistoryType> =
  (typeof HISTORY_CATEGORIES)[T][number];
export type SourceId = {
  [T in HistoryType]: `${T}/${HistoryCategory<T>}`;
}[HistoryType];

export const HISTORY_TYPES = Object.keys(HISTORY_CATEGORIES) as HistoryType[];

export const TIME_RANGES = ["WEEK", "MONTH", "MONTH_3", "MONTH_6"] as const;
export type TimeRange = (typeof TIME_RANGES)[number];

export const STATUS_GROUPS = ["success", "pending", "failed"] as const;
export type StatusGroup = (typeof STATUS_GROUPS)[number];

export const DEPOSIT_METHODS = ["CARD_TO_CARD", "ACCOUNT_TO_ACCOUNT"] as const;
export type DepositMethod = (typeof DEPOSIT_METHODS)[number];

export type SortField = "date" | "amount";
export type SortOrder = "asc" | "desc";
export interface HistorySort {
  field: SortField;
  order: SortOrder;
}

export interface HistoryFilters {
  time: TimeRange | null;
  status: StatusGroup | null;
  currency: string | null;
  depositType: DepositMethod | null;
}
export type FilterKey = keyof HistoryFilters;

export const EMPTY_FILTERS: HistoryFilters = {
  time: null,
  status: null,
  currency: null,
  depositType: null,
};

export interface HistoryState {
  type: HistoryType;
  category: HistoryCategory;
  page: number;
  filters: HistoryFilters;
  sort: HistorySort | null;
}

/** URL key per filter. */
export const FILTER_PARAM: Record<FilterKey, string> = {
  time: "time",
  status: "status",
  currency: "currency",
  depositType: "deposit-type",
};

const DEFAULT_TYPE: HistoryType = "trade";
const CURRENCY_RE = /^[A-Z0-9]{2,12}$/;

// Values written by the pre-query-param history screens. Accepted on read so
// old bookmarks (redirected by next.config.js with their query intact) keep
// their filters.
const LEGACY_STATUS: Record<string, StatusGroup> = {
  COMPLETED: "success",
  SUCCESSFUL: "success",
  CONFIRMED: "success",
  INCOMPLETE: "failed",
  FAILED: "failed",
  PENDING: "pending",
};

function oneOf<T extends string>(
  list: readonly T[],
  value: string | null | undefined
): T | null {
  return value != null && (list as readonly string[]).includes(value)
    ? (value as T)
    : null;
}

export function isHistoryType(value: string | null): value is HistoryType {
  return oneOf(HISTORY_TYPES, value) !== null;
}

export function defaultCategory(type: HistoryType): HistoryCategory {
  return HISTORY_CATEGORIES[type][0];
}

export function toSourceId(type: HistoryType, category: HistoryCategory) {
  return `${type}/${category}` as SourceId;
}

function parseStatus(params: URLSearchParams): StatusGroup | null {
  const raw = params.get("status") ?? params.get("withdraw-status");
  return (
    oneOf(STATUS_GROUPS, raw) ?? (raw ? (LEGACY_STATUS[raw] ?? null) : null)
  );
}

function parseSort(params: URLSearchParams): HistorySort | null {
  const field = oneOf<SortField>(
    ["date", "amount"],
    params.get("sort") ?? params.get("sort-field")
  );
  const rawOrder = params.get("order") ?? params.get("sort-order");
  const order =
    oneOf<SortOrder>(["asc", "desc"], rawOrder) ??
    (rawOrder === "ascending"
      ? "asc"
      : rawOrder === "descending"
        ? "desc"
        : null);
  return field && order ? { field, order } : null;
}

export function parseHistoryParams(params: URLSearchParams): HistoryState {
  const rawType = params.get("type");
  const type = isHistoryType(rawType) ? rawType : DEFAULT_TYPE;
  const category =
    oneOf<HistoryCategory>(HISTORY_CATEGORIES[type], params.get("category")) ??
    defaultCategory(type);

  const page = Number.parseInt(params.get("page") ?? "", 10);
  const currency = params.get("currency")?.toUpperCase() ?? null;

  return {
    type,
    category,
    page: Number.isFinite(page) && page > 0 ? page : 1,
    filters: {
      time: oneOf(TIME_RANGES, params.get("time")),
      status: parseStatus(params),
      // "TMN" was written by the old picker for Toman; the API only knows IRR.
      currency:
        currency === "TMN"
          ? "IRR"
          : currency && CURRENCY_RE.test(currency)
            ? currency
            : null,
      depositType: oneOf(DEPOSIT_METHODS, params.get("deposit-type")),
    },
    sort: parseSort(params),
  };
}

export function serializeHistoryParams(state: HistoryState): URLSearchParams {
  const params = new URLSearchParams();
  if (
    state.type !== DEFAULT_TYPE ||
    state.category !== defaultCategory(state.type)
  ) {
    params.set("type", state.type);
  }
  if (state.category !== defaultCategory(state.type)) {
    params.set("category", state.category);
  }
  (Object.keys(FILTER_PARAM) as FilterKey[]).forEach((key) => {
    const value = state.filters[key];
    if (value) params.set(FILTER_PARAM[key], value);
  });
  if (state.sort) {
    params.set("sort", state.sort.field);
    params.set("order", state.sort.order);
  }
  if (state.page > 1) params.set("page", String(state.page));
  return params;
}

export function historyHrefFromState(state: HistoryState): string {
  const query = serializeHistoryParams(state).toString();
  return query ? `${HISTORY_PATH}?${query}` : HISTORY_PATH;
}

/** Link into a list, e.g. `historyHref("deposit", "fiat")`. */
export function historyHref<T extends HistoryType>(
  type: T,
  category: HistoryCategory<T> = defaultCategory(type)
): string {
  return historyHrefFromState({
    type,
    category,
    page: 1,
    filters: EMPTY_FILTERS,
    sort: null,
  });
}

export interface HistoryPatch {
  type?: HistoryType;
  category?: HistoryCategory;
  page?: number;
  filters?: Partial<HistoryFilters>;
  sort?: HistorySort | null;
}

/**
 * Applies a patch with the list's navigation rules:
 * - changing tab resets category, filters and sort;
 * - anything other than a pure page change goes back to page 1 (a narrower
 *   filter or new sort order must not land on a page past the end).
 * Filters a source does not support are dropped by `pruneForSource`.
 */
export function applyHistoryPatch(
  state: HistoryState,
  patch: HistoryPatch
): HistoryState {
  const typeChanged = patch.type !== undefined && patch.type !== state.type;
  const type = patch.type ?? state.type;
  const category =
    patch.category ?? (typeChanged ? defaultCategory(type) : state.category);

  const onlyPage = Object.keys(patch).every((key) => key === "page");

  return {
    type,
    category,
    page: onlyPage ? Math.max(1, patch.page ?? state.page) : 1,
    filters: typeChanged
      ? { ...EMPTY_FILTERS, ...patch.filters }
      : { ...state.filters, ...patch.filters },
    sort:
      patch.sort !== undefined ? patch.sort : typeChanged ? null : state.sort,
  };
}
