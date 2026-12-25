/**
 * One status grouping per list, used for BOTH the row badge and the status
 * filter. Keeping them in one table is what stops a row that reads "ناموفق"
 * from disappearing when the user filters by "ناموفق".
 *
 * Every API status that is neither success nor failed is pending, so a status
 * added to the API later shows up as "درحال انجام" and is still matched by the
 * pending filter.
 */
import {
  CryptoDepositStatusType,
  CryptoWithdrawStatusType,
  FiatDepositStatusType,
  FiatWithdrawStatusType,
  InternalDepositItemOutputDTOV1StatusType,
  ManualTradeStatusType,
  OTCTradeStatusType,
  ServiceRequestStatusType,
} from "@narbit/data";
import type { StatusGroup } from "./search-params";

export const STATUS_LABEL: Record<StatusGroup, string> = {
  success: "موفق",
  pending: "درحال انجام",
  failed: "ناموفق",
};

export interface StatusGrouping<T extends string> {
  groupOf: (status: T | string | null | undefined) => StatusGroup;
  statusesOf: (group: StatusGroup) => T[];
}

function grouping<T extends string>(
  all: Record<string, T>,
  success: readonly T[],
  failed: readonly T[]
): StatusGrouping<T> {
  const values = Object.values(all);
  const byGroup: Record<StatusGroup, T[]> = {
    success: [...success],
    failed: [...failed],
    pending: values.filter((s) => !success.includes(s) && !failed.includes(s)),
  };
  return {
    groupOf: (status) =>
      success.includes(status as T)
        ? "success"
        : failed.includes(status as T)
          ? "failed"
          : "pending",
    statusesOf: (group) => byGroup[group],
  };
}

export const otcTradeStatus = grouping(
  OTCTradeStatusType,
  ["COMPLETED"],
  ["INCOMPLETE", "EXPIRED", "CANCELED"]
);

/**
 * A cancelled OTC order stays in the failed group (badge tone and the
 * "ناموفق" filter), but its pill names it: the user, or support, cancelled it.
 */
export function otcTradeStatusLabel(
  status: string | null | undefined
): string | undefined {
  return status === OTCTradeStatusType.CANCELED ? "لغو شده" : undefined;
}

export const manualTradeStatus = grouping(
  ManualTradeStatusType,
  ["SUCCESSFUL"],
  ["FAILED", "CANCELLED"]
);

export const fiatDepositStatus = grouping(
  FiatDepositStatusType,
  ["SUCCESSFUL"],
  ["FAILED", "ADMIN_REJECTED"]
);

export const cryptoDepositStatus = grouping(
  CryptoDepositStatusType,
  ["CREDITED"],
  ["FAILED", "ADMIN_REJECTED"]
);

export const fiatWithdrawStatus = grouping(
  FiatWithdrawStatusType,
  ["SUCCESSFUL"],
  ["FAILED", "REVERSED", "ADMIN_REJECTED"]
);

export const cryptoWithdrawStatus = grouping(
  CryptoWithdrawStatusType,
  ["CONFIRMED", "MANUALLY_COMPLETED"],
  ["FAILED", "CANCELED_BY_USER", "ADMIN_REJECTED", "REVERSED"]
);

export const internalDepositStatus = grouping(
  InternalDepositItemOutputDTOV1StatusType,
  ["COMPLETED"],
  ["FAILED", "REVERSED"]
);

/** A gift card order as a withdraw: delivered (fully or partly) is success. */
export const internalWithdrawStatus = grouping(
  ServiceRequestStatusType,
  ["COMPLETED", "PARTIALLY_COMPLETED"],
  ["REJECTED", "CANCELED"]
);
