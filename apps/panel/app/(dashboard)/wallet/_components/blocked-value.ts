import type { AccountWithValuationNormalized } from "@narbit/data";
import { decimalize } from "@narbit/utils";

/**
 * Value of the accounts' `blocked` balances in `currency` (toman or USDT), as
 * an exact decimal string.
 *
 * An account's `value_in_*` prices its whole balance (`available + blocked`),
 * so the blocked share is `value × blocked / (available + blocked)`. That keeps
 * the locked total on the same prices as the asset rows and the portfolio
 * total, which already include it — no separate price lookup.
 */
export function sumBlockedValue(
  accounts: Pick<
    AccountWithValuationNormalized,
    "available" | "blocked" | "value_in_irt" | "value_in_usdt"
  >[],
  currency: "TMN" | "USDT"
): string {
  return accounts
    .reduce((sum, account) => {
      const blocked = decimalize(account.blocked);
      const balance = decimalize(account.available).plus(blocked);
      if (!blocked.gt(0) || !balance.gt(0)) return sum;
      const value = decimalize(
        currency === "TMN" ? account.value_in_irt : account.value_in_usdt
      );
      return sum.plus(value.times(blocked).div(balance));
    }, decimalize(0))
    .toFixed();
}
