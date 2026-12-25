"use client";

import { useMemo } from "react";
import type { WithdrawCurrencyOptionNormalized } from "@narbit/data";
import type { Irt } from "@narbit/utils";
import {
  canSubmitWithdraw,
  computeFinalAmount,
  estimateAmountValueIrt,
  findCurrencyOption,
  isAmountOverDailyRemaining,
  validateDestinationAddress,
  validateDestinationTag,
  validateWithdrawAmount,
} from "./withdraw-options";
import type { CryptoWithdrawDraft } from "./types";

interface UseWithdrawMetaArgs {
  draft: CryptoWithdrawDraft;
  items: WithdrawCurrencyOptionNormalized[];
  dailyRemainingIrt: Irt | null;
}

export interface WithdrawDerivedMeta {
  selectedCurrency: WithdrawCurrencyOptionNormalized | null;
  availableBalance: string | null;
  balanceValueIrt: Irt | null;
  fee: string | null;
  minWithdraw: string | null;
  finalAmount: string;
  amountError: string | null;
  addressError: string | null;
  tagError: string | null;
  isDailyLimited: boolean;
  requiresDestinationTag: boolean;
  canSubmitWithdraw: boolean;
}

/**
 * Validation-derived view of the draft. Everything here is computed during
 * render from the draft plus the options response — no effects, no cached
 * copies that can drift from the draft.
 */
export function useWithdrawMeta({
  draft,
  items,
  dailyRemainingIrt,
}: UseWithdrawMetaArgs): WithdrawDerivedMeta {
  return useMemo(() => {
    const selectedCurrency = draft.currency
      ? findCurrencyOption(items, draft.currency)
      : null;
    const availableBalance = selectedCurrency?.available_balance ?? null;
    const balanceValueIrt = selectedCurrency?.balance_value_in_irt ?? null;
    const fee = draft.network?.withdraw_fee ?? null;
    const minWithdraw = draft.network?.minimum_withdraw_amount ?? null;
    const amountValueIrt = estimateAmountValueIrt(
      draft.amount,
      availableBalance,
      balanceValueIrt
    );

    return {
      selectedCurrency,
      availableBalance,
      balanceValueIrt,
      fee,
      minWithdraw,
      finalAmount: computeFinalAmount(draft.amount, fee),
      amountError: validateWithdrawAmount(draft, availableBalance),
      addressError: validateDestinationAddress(draft),
      tagError: validateDestinationTag(draft),
      isDailyLimited: isAmountOverDailyRemaining(
        amountValueIrt,
        dailyRemainingIrt
      ),
      requiresDestinationTag: Boolean(draft.network?.requires_memo_tag),
      canSubmitWithdraw: canSubmitWithdraw(
        draft,
        availableBalance,
        dailyRemainingIrt,
        balanceValueIrt
      ),
    };
  }, [dailyRemainingIrt, draft, items]);
}
