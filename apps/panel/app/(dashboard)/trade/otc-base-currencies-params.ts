import type { OtcSearchBaseCurrenciesParams } from "@narbit/data/model";

/** Shared page size for trade base list (prefetch, page-1 selection, infinite picker). */
export const OTC_BASE_PAGE_SIZE = 50;

export const OTC_DEFAULT_BASE_PARAMS = {
  page: 1,
  page_size: OTC_BASE_PAGE_SIZE,
} as const satisfies OtcSearchBaseCurrenciesParams;
