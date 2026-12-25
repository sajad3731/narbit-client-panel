import {
  ActivationStatusType,
  CurrencyType,
  TransferMethodType,
  type FiatConfigRestOutputDTOV1,
} from "@narbit/data";

/**
 * The fiat config this screen's numbers come from.
 *
 * `SearchFiatConfigs` returns one entry per (currency, transfer method) pair —
 * INSTANT alongside ACCOUNT_TO_ACCOUNT, CARD_TO_CARD and MANUAL — and each
 * carries its own minimum and its own fee schedule. This screen only ever calls
 * the instant endpoints (`RequestInstantWithdraw` / `ConfirmInstantWithdraw`),
 * so it has to read the INSTANT row specifically.
 *
 * Matching on status alone, as this used to, meant that whenever the INSTANT
 * row was not the first ACTIVE one in the list the UI quoted another method's
 * minimum and fees against an instant withdrawal. There is deliberately no
 * cross-method fallback now: a different method's numbers are wrong here, and
 * quoting a fee the backend will not charge is worse than quoting none.
 *
 * ACTIVE is preferred among INSTANT rows (preserving the previous intent), but
 * an inactive INSTANT row is still returned — its amounts remain the correct
 * ones to display, and gating submission is the caller's concern.
 */
export function selectInstantWithdrawConfig(
  items: FiatConfigRestOutputDTOV1[] | undefined
): FiatConfigRestOutputDTOV1 | null {
  const instant = (items ?? []).filter(
    (config) =>
      config.transfer_method_type === TransferMethodType.INSTANT &&
      config.currency_type === CurrencyType.IRR
  );

  return (
    instant.find(
      (config) => config.withdraw_status_type === ActivationStatusType.ACTIVE
    ) ??
    instant[0] ??
    null
  );
}
