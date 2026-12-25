import {
  getApiRouterTypeCRYPTOSearchCryptoDepositsQueryKey,
  getApiRouterTypeCRYPTOSearchCryptoWithdrawsQueryKey,
  getApiRouterTypeFIATSearchFiatDepositsQueryKey,
  getApiRouterTypeFIATSearchFiatWithdrawsQueryKey,
  getReportSearchInternalDepositsQueryKey,
  getReportSearchInternalWithdrawsQueryKey,
  normalizeCryptoSearchCryptoDepositsResponse,
  normalizeCryptoSearchCryptoWithdrawsResponse,
  normalizeFiatSearchDepositsResponse,
  normalizeFiatSearchWithdrawsResponse,
  type apiRouterTypeCRYPTOSearchCryptoDeposits,
  type apiRouterTypeCRYPTOSearchCryptoWithdraws,
  type apiRouterTypeFIATSearchFiatDeposits,
  type apiRouterTypeFIATSearchFiatWithdraws,
  type ApiRouterTypeCRYPTOSearchCryptoDepositsParams,
  type ApiRouterTypeCRYPTOSearchCryptoWithdrawsParams,
  type ApiRouterTypeFIATSearchFiatDepositsParams,
  type ApiRouterTypeFIATSearchFiatWithdrawsParams,
  type CryptoDepositNormalized,
  type CryptoWithdrawNormalized,
  type CurrencyType,
  DepositType,
  type FiatDepositNormalized,
  type FiatWithdrawNormalized,
  type InternalDepositItemOutputDTOV1,
  type InternalWithdrawItemOutputDTOV1,
  type reportSearchInternalDeposits,
  type ReportSearchInternalDepositsParams,
  type reportSearchInternalWithdraws,
  type ReportSearchInternalWithdrawsParams,
} from "@narbit/data";
import { decimalize } from "@narbit/utils";
import {
  AmountCell,
  CurrencyCell,
  DateCell,
  formatAmount,
  formatToman,
  MutedCell,
  StatusPill,
  TMN_LOGO,
} from "../../_components/cells";
import { getDateRange } from "../date-range";
import type { DepositMethod, HistorySort, StatusGroup } from "../search-params";
import {
  cryptoDepositStatus,
  cryptoWithdrawStatus,
  fiatDepositStatus,
  fiatWithdrawStatus,
  internalDepositStatus,
  internalWithdrawStatus,
} from "../status";
import { explodedSearch, toApiOrder } from "./shared";
import { defineSource, type HistoryColumn } from "./types";

function sortParams(sort: HistorySort | null) {
  if (!sort) return {};
  return {
    sort_field:
      sort.field === "date" ? ("created_at" as const) : ("amount" as const),
    sort_order: toApiOrder(sort.order),
  };
}

function dateColumn<T>(
  createdAt: (item: T) => string | null | undefined
): HistoryColumn<T> {
  return {
    id: "date",
    title: "تاریخ",
    sortField: "date",
    render: (item) => <DateCell value={createdAt(item)} />,
  };
}

function amountColumn<T>(
  amount: (item: T) => { code: string; value: string },
  sortable = true
): HistoryColumn<T> {
  return {
    id: "amount",
    title: "مقدار",
    sortField: sortable ? "amount" : undefined,
    render: (item) => {
      const { code, value } = amount(item);
      return <AmountCell code={code} amount={value} />;
    },
  };
}

const FIAT_DEPOSIT_TYPE: Record<string, string> = {
  ACCOUNT_TO_ACCOUNT: "حساب به حساب",
  CARD_TO_CARD: "کارت به کارت",
  MANUAL: "حساب به حساب",
};

/** Account-to-account in the filter covers both automated and manual deposits. */
function depositTypesOf(
  method: DepositMethod | null
): DepositType[] | undefined {
  if (!method) return undefined;
  switch (method) {
    case "ACCOUNT_TO_ACCOUNT":
      return [DepositType.ACCOUNT_TO_ACCOUNT, DepositType.MANUAL];
    case "CARD_TO_CARD":
      return [DepositType.CARD_TO_CARD];
    default: {
      const _exhaustive: never = method;
      return _exhaustive;
    }
  }
}

const DEPOSIT_EMPTY = "هنوز ‌واریزی انجام نداده‌اید.";
const WITHDRAW_EMPTY = {
  description: "هنوز ‌برداشتی انجام نداده‌اید.",
  action: { label: "بازگشت به کیف پول", href: "/wallet" },
};

// ------------------------------------------------------------- fiat deposit

export const fiatDepositsSource = defineSource<
  ApiRouterTypeFIATSearchFiatDepositsParams,
  Awaited<ReturnType<typeof apiRouterTypeFIATSearchFiatDeposits>>,
  FiatDepositNormalized
>({
  id: "deposit/fiat",
  filters: ["time", "status", "depositType"],
  getQueryKey: getApiRouterTypeFIATSearchFiatDepositsQueryKey,
  fetchPage: explodedSearch(getApiRouterTypeFIATSearchFiatDepositsQueryKey),
  buildParams: ({ filters, sort }) => {
    const range = filters.time ? getDateRange(filters.time) : undefined;
    return {
      date_from: range?.from,
      date_to: range?.to,
      deposit_types: depositTypesOf(filters.depositType),
      deposit_status_types: filters.status
        ? fiatDepositStatus.statusesOf(filters.status)
        : undefined,
      ...sortParams(sort),
    };
  },
  toPage: (raw) => {
    const { data } = normalizeFiatSearchDepositsResponse(raw);
    return { items: data.items, total: data.total };
  },
  getKey: (d) => d.fiat_deposit_uuid,
  getHref: (d) => `/history/deposit/fiat/${d.fiat_deposit_uuid}`,
  columns: [
    {
      id: "title",
      title: "عنوان",
      render: () => <CurrencyCell logo={TMN_LOGO} name="واریز تومان" />,
    },
    {
      id: "type",
      title: "نوع",
      render: (d) => (
        <MutedCell>{FIAT_DEPOSIT_TYPE[d.deposit_type] ?? "-"}</MutedCell>
      ),
    },
    {
      id: "status",
      title: "وضعیت",
      render: (d) => (
        <StatusPill status={fiatDepositStatus.groupOf(d.deposit_status_type)} />
      ),
    },
    dateColumn((d) => d.created_at),
    amountColumn((d) => ({ code: "TMN", value: formatToman(d.amount) })),
  ],
  toMobileRow: (d) => ({
    logo: TMN_LOGO,
    title: "واریز تومان",
    code: "TMN",
    amount: formatToman(d.amount),
    status: fiatDepositStatus.groupOf(d.deposit_status_type),
  }),
  empty: {
    description: DEPOSIT_EMPTY,
    action: { label: "شروع واریز", href: "/deposit/fiat" },
  },
});

// ----------------------------------------------------------- crypto deposit

export const cryptoDepositsSource = defineSource<
  ApiRouterTypeCRYPTOSearchCryptoDepositsParams,
  Awaited<ReturnType<typeof apiRouterTypeCRYPTOSearchCryptoDeposits>>,
  CryptoDepositNormalized
>({
  id: "deposit/crypto",
  filters: ["time", "status", "currency"],
  getQueryKey: getApiRouterTypeCRYPTOSearchCryptoDepositsQueryKey,
  fetchPage: explodedSearch(getApiRouterTypeCRYPTOSearchCryptoDepositsQueryKey),
  buildParams: ({ filters, sort }) => {
    const range = filters.time ? getDateRange(filters.time) : undefined;
    return {
      created_at_from: range?.from,
      created_at_to: range?.to,
      currency_types: filters.currency
        ? [filters.currency as CurrencyType]
        : undefined,
      status_types: filters.status
        ? cryptoDepositStatus.statusesOf(filters.status)
        : undefined,
      ...sortParams(sort),
    };
  },
  toPage: (raw) => {
    const { data } = normalizeCryptoSearchCryptoDepositsResponse(raw);
    return { items: data.items, total: data.total };
  },
  getKey: (d) => d.crypto_deposit_uuid,
  getHref: (d) => `/history/deposit/crypto/${d.crypto_deposit_uuid}`,
  columns: [
    {
      id: "title",
      title: "عنوان",
      render: (d) => (
        <CurrencyCell
          logo={d.currency_type_meta.logo_url}
          name={`واریز ${d.currency_type_meta.persian_name}`}
        />
      ),
    },
    {
      id: "network",
      title: "شبکه",
      render: (d) => <MutedCell>{d.network_currency_type}</MutedCell>,
    },
    {
      id: "status",
      title: "وضعیت",
      render: (d) => (
        <StatusPill status={cryptoDepositStatus.groupOf(d.status_type)} />
      ),
    },
    dateColumn((d) => d.created_at),
    amountColumn((d) => ({
      code: d.currency_type_meta.code,
      value: formatAmount(d.amount, d.currency_type_meta.precision),
    })),
  ],
  toMobileRow: (d) => ({
    logo: d.currency_type_meta.logo_url,
    title: `واریز ${d.currency_type_meta.persian_name}`,
    code: d.currency_type_meta.code,
    amount: formatAmount(d.amount, d.currency_type_meta.precision),
    status: cryptoDepositStatus.groupOf(d.status_type),
  }),
  empty: {
    description: DEPOSIT_EMPTY,
    action: { label: "شروع واریز", href: "/deposit/crypto" },
  },
});

// --------------------------------------------------------- internal deposit

const INTERNAL_SOURCE_LABEL: Record<string, string> = {
  INTERNAL_TRANSFER: "انتقال داخلی",
  GIFT_PAYOUT: "دریافت جایزه",
  GIFT_CARD_REFUND: "بازگشت وجه گیفت کارت",
};

const GIFT_CARD_REFUND = "GIFT_CARD_REFUND";

function giftCardOrderHref(orderUuid: string) {
  return `/gift-cards/orders/${orderUuid}`;
}

/**
 * A gift card refund row carries its order's status (canceled, rejected,
 * partially delivered). The refund itself has always been paid back, so it
 * reads as success instead of the order's "failed".
 */
function internalDepositGroup(d: InternalDepositItemOutputDTOV1): StatusGroup {
  return d.source_type === GIFT_CARD_REFUND
    ? "success"
    : internalDepositStatus.groupOf(d.status_type);
}

/** Refund rows name the brand and order; other sources have no extra text. */
function internalDepositType(d: InternalDepositItemOutputDTOV1) {
  const label = INTERNAL_SOURCE_LABEL[d.source_type] ?? "-";
  return d.source_type === GIFT_CARD_REFUND && d.order_number
    ? `${label} ${d.brand_name_fa ?? d.brand_name ?? ""} (${d.order_number})`
    : label;
}

/** Internal deposits come back un-normalized, so IRR is still in rial. */
function internalAmount(d: InternalDepositItemOutputDTOV1) {
  return d.currency_type === "IRR"
    ? { code: "TMN", value: decimalize(d.amount).dividedBy(10).toFixed(0) }
    : {
        code: d.currency_type_meta.code,
        value: formatAmount(d.amount, d.currency_type_meta.precision),
      };
}

export const internalDepositsSource = defineSource<
  ReportSearchInternalDepositsParams,
  Awaited<ReturnType<typeof reportSearchInternalDeposits>>,
  InternalDepositItemOutputDTOV1
>({
  id: "deposit/internal",
  filters: ["time", "currency"],
  getQueryKey: getReportSearchInternalDepositsQueryKey,
  fetchPage: explodedSearch(getReportSearchInternalDepositsQueryKey),
  // The endpoint only sorts by date, so `sort_order` alone is correct here.
  buildParams: ({ filters, sort }) => {
    const range = filters.time ? getDateRange(filters.time) : undefined;
    return {
      created_at_from: range?.from,
      created_at_to: range?.to,
      currency_types: filters.currency
        ? [filters.currency as CurrencyType]
        : undefined,
      sort_order: sort?.field === "date" ? toApiOrder(sort.order) : undefined,
    };
  },
  toPage: (raw) => ({ items: raw.data.items, total: raw.data.total_count }),
  getKey: (d) => `${d.source_type}:${d.reference_uuid}`,
  getHref: (d) =>
    d.source_type === GIFT_CARD_REFUND
      ? giftCardOrderHref(d.reference_uuid)
      : `/history/deposit/internal/${d.reference_uuid}?type=${d.source_type}`,
  columns: [
    {
      id: "title",
      title: "عنوان",
      render: (d) => (
        <CurrencyCell
          logo={d.currency_type_meta.logo_url}
          name={`واریز ${d.currency_type === "IRR" ? "تومان" : d.currency_type_meta.persian_name}`}
        />
      ),
    },
    {
      id: "type",
      title: "نوع",
      render: (d) => <MutedCell>{internalDepositType(d)}</MutedCell>,
    },
    {
      id: "status",
      title: "وضعیت",
      render: (d) => <StatusPill status={internalDepositGroup(d)} />,
    },
    dateColumn((d) => d.created_at),
    amountColumn(internalAmount, false),
  ],
  toMobileRow: (d) => {
    const { code, value } = internalAmount(d);
    return {
      logo: d.currency_type_meta.logo_url,
      title: internalDepositType(d),
      code,
      amount: value,
      status: internalDepositGroup(d),
    };
  },
  empty: { description: "هنوز ‌واریز داخلی ثبت نشده است" },
});

// ------------------------------------------------------------ fiat withdraw

export const fiatWithdrawsSource = defineSource<
  ApiRouterTypeFIATSearchFiatWithdrawsParams,
  Awaited<ReturnType<typeof apiRouterTypeFIATSearchFiatWithdraws>>,
  FiatWithdrawNormalized
>({
  id: "withdraw/fiat",
  filters: ["time", "status"],
  getQueryKey: getApiRouterTypeFIATSearchFiatWithdrawsQueryKey,
  fetchPage: explodedSearch(getApiRouterTypeFIATSearchFiatWithdrawsQueryKey),
  buildParams: ({ filters, sort }) => {
    const range = filters.time ? getDateRange(filters.time) : undefined;
    return {
      date_from: range?.from,
      date_to: range?.to,
      withdraw_status_types: filters.status
        ? fiatWithdrawStatus.statusesOf(filters.status)
        : undefined,
      ...sortParams(sort),
    };
  },
  toPage: (raw) => {
    const { data } = normalizeFiatSearchWithdrawsResponse(raw);
    return { items: data.items, total: data.total };
  },
  getKey: (w) => w.fiat_withdraw_uuid,
  getHref: (w) => `/history/withdraw/fiat/${w.fiat_withdraw_uuid}`,
  columns: [
    {
      id: "title",
      title: "عنوان",
      render: () => <CurrencyCell logo={TMN_LOGO} name="برداشت تومان" />,
    },
    {
      id: "status",
      title: "وضعیت",
      render: (w) => (
        <StatusPill
          status={fiatWithdrawStatus.groupOf(w.withdraw_status_type)}
        />
      ),
    },
    dateColumn((w) => w.created_at),
    amountColumn((w) => ({ code: "TMN", value: formatToman(w.amount) })),
  ],
  toMobileRow: (w) => ({
    logo: TMN_LOGO,
    title: "برداشت تومان",
    code: "TMN",
    amount: formatToman(w.amount),
    status: fiatWithdrawStatus.groupOf(w.withdraw_status_type),
  }),
  empty: WITHDRAW_EMPTY,
});

// ---------------------------------------------------------- crypto withdraw

export const cryptoWithdrawsSource = defineSource<
  ApiRouterTypeCRYPTOSearchCryptoWithdrawsParams,
  Awaited<ReturnType<typeof apiRouterTypeCRYPTOSearchCryptoWithdraws>>,
  CryptoWithdrawNormalized
>({
  id: "withdraw/crypto",
  filters: ["time", "status", "currency"],
  getQueryKey: getApiRouterTypeCRYPTOSearchCryptoWithdrawsQueryKey,
  fetchPage: explodedSearch(
    getApiRouterTypeCRYPTOSearchCryptoWithdrawsQueryKey
  ),
  buildParams: ({ filters, sort }) => {
    const range = filters.time ? getDateRange(filters.time) : undefined;
    return {
      created_at_from: range?.from,
      created_at_to: range?.to,
      currency_types: filters.currency
        ? [filters.currency as CurrencyType]
        : undefined,
      status_types: filters.status
        ? cryptoWithdrawStatus.statusesOf(filters.status)
        : undefined,
      ...sortParams(sort),
    };
  },
  toPage: (raw) => {
    const { data } = normalizeCryptoSearchCryptoWithdrawsResponse(raw);
    return { items: data.items, total: data.total };
  },
  getKey: (w) => w.crypto_withdraw_uuid,
  getHref: (w) => `/history/withdraw/crypto/${w.crypto_withdraw_uuid}`,
  columns: [
    {
      id: "title",
      title: "عنوان",
      render: (w) => (
        <CurrencyCell
          logo={w.currency_type_meta.logo_url}
          name={`برداشت ${w.currency_type_meta.persian_name}`}
        />
      ),
    },
    {
      id: "status",
      title: "وضعیت",
      render: (w) => (
        <StatusPill status={cryptoWithdrawStatus.groupOf(w.status_type)} />
      ),
    },
    dateColumn((w) => w.created_at),
    amountColumn((w) => ({
      code: w.currency_type_meta.code,
      value: formatAmount(w.amount, w.currency_type_meta.precision),
    })),
  ],
  toMobileRow: (w) => ({
    logo: w.currency_type_meta.logo_url,
    title: `برداشت ${w.currency_type_meta.persian_name}`,
    code: w.currency_type_meta.code,
    amount: formatAmount(w.amount, w.currency_type_meta.precision),
    status: cryptoWithdrawStatus.groupOf(w.status_type),
  }),
  empty: WITHDRAW_EMPTY,
});

// -------------------------------------------------------- internal withdraw

/** Each row is a gift card order: its full USDT total, dated at purchase. */
function giftCardOrderTitle(w: InternalWithdrawItemOutputDTOV1) {
  return `خرید گیفت کارت ${w.brand_name_fa ?? w.brand_name}`;
}

function internalWithdrawAmount(w: InternalWithdrawItemOutputDTOV1) {
  return {
    code: w.currency_type_meta.code,
    value: formatAmount(w.amount, w.currency_type_meta.precision),
  };
}

export const internalWithdrawsSource = defineSource<
  ReportSearchInternalWithdrawsParams,
  Awaited<ReturnType<typeof reportSearchInternalWithdraws>>,
  InternalWithdrawItemOutputDTOV1
>({
  id: "withdraw/internal",
  filters: ["time", "currency"],
  getQueryKey: getReportSearchInternalWithdrawsQueryKey,
  fetchPage: explodedSearch(getReportSearchInternalWithdrawsQueryKey),
  // The endpoint only sorts by date, so `sort_order` alone is correct here.
  buildParams: ({ filters, sort }) => {
    const range = filters.time ? getDateRange(filters.time) : undefined;
    return {
      created_at_from: range?.from,
      created_at_to: range?.to,
      currency_types: filters.currency
        ? [filters.currency as CurrencyType]
        : undefined,
      sort_order: sort?.field === "date" ? toApiOrder(sort.order) : undefined,
    };
  },
  toPage: (raw) => ({ items: raw.data.items, total: raw.data.total_count }),
  getKey: (w) => `${w.source_type}:${w.reference_uuid}`,
  getHref: (w) => giftCardOrderHref(w.reference_uuid),
  columns: [
    {
      id: "title",
      title: "عنوان",
      render: (w) => (
        <CurrencyCell
          logo={w.currency_type_meta.logo_url}
          name={giftCardOrderTitle(w)}
        />
      ),
    },
    {
      id: "order",
      title: "شماره سفارش",
      render: (w) => <MutedCell>{w.order_number}</MutedCell>,
    },
    {
      id: "status",
      title: "وضعیت",
      render: (w) => (
        <StatusPill status={internalWithdrawStatus.groupOf(w.status_type)} />
      ),
    },
    dateColumn((w) => w.created_at),
    amountColumn(internalWithdrawAmount, false),
  ],
  toMobileRow: (w) => {
    const { code, value } = internalWithdrawAmount(w);
    return {
      logo: w.currency_type_meta.logo_url,
      title: giftCardOrderTitle(w),
      code,
      amount: value,
      status: internalWithdrawStatus.groupOf(w.status_type),
    };
  },
  empty: {
    description: "هنوز گیفت کارتی خریداری نکرده‌اید.",
    action: { label: "خرید گیفت کارت", href: "/gift-cards" },
  },
});
