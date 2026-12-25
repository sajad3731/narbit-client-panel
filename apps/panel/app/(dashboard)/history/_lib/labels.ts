import type {
  DepositMethod,
  FilterKey,
  HistoryCategory,
  HistoryType,
  StatusGroup,
  TimeRange,
} from "./search-params";
import { STATUS_LABEL } from "./status";

export const TYPE_LABEL: Record<HistoryType, string> = {
  trade: "معاملات",
  deposit: "واریز",
  withdraw: "برداشت",
};

export const CATEGORY_LABEL: {
  [T in HistoryType]: Record<HistoryCategory<T>, string>;
} = {
  trade: {
    all: "همه معاملات کاربر",
    buy: "خرید",
    sell: "فروش",
    manual: "معاملات OTC",
  },
  deposit: {
    fiat: "واریز تومان",
    crypto: "واریز رمزارز",
    internal: "جوایز و انتقال داخلی",
  },
  withdraw: {
    fiat: "برداشت تومان",
    crypto: "برداشت رمزارز",
    internal: "انتقال داخلی",
  },
};

export interface FilterOption<V extends string = string> {
  value: V;
  label: string;
}

const TIME_OPTIONS: FilterOption<TimeRange>[] = [
  { value: "WEEK", label: "7 روز" },
  { value: "MONTH", label: "1 ماه" },
  { value: "MONTH_3", label: "3 ماه" },
  { value: "MONTH_6", label: "6 ماه" },
];

const STATUS_OPTIONS: FilterOption<StatusGroup>[] = (
  ["success", "pending", "failed"] as const
).map((value) => ({ value, label: STATUS_LABEL[value] }));

const DEPOSIT_METHOD_OPTIONS: FilterOption<DepositMethod>[] = [
  { value: "CARD_TO_CARD", label: "کارت به کارت" },
  { value: "ACCOUNT_TO_ACCOUNT", label: "حساب به حساب" },
];

/** `options` absent = the filter has its own picker (currency search). */
export const FILTER_DEFS: Record<
  FilterKey,
  { title: string; options?: FilterOption[] }
> = {
  time: { title: "بازه زمانی", options: TIME_OPTIONS },
  status: { title: "وضعیت", options: STATUS_OPTIONS },
  depositType: { title: "نوع واریز", options: DEPOSIT_METHOD_OPTIONS },
  currency: { title: "رمزارز" },
};

export function currencyLabel(code: string) {
  return code === "IRR" ? "TMN" : code;
}

export function filterValueLabel(
  key: FilterKey,
  value: string | null
): string | null {
  if (!value) return null;
  if (key === "currency") return currencyLabel(value);
  return (
    FILTER_DEFS[key].options?.find((o) => o.value === value)?.label ?? value
  );
}
