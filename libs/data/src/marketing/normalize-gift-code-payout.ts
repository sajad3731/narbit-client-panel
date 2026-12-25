import { decimalize, rialToIrt, type Irt } from "@narbit/utils";
import type { apiRouterTypeMARKETINGSearchGiftCodePayoutsResponseSuccess } from "../generated/hooks/marketing/marketing";
import type { SearchUserGiftCodePayoutsOutputDTOV1 } from "../generated/model/search-user-gift-code-payouts-output-dto-v1";
import type { UserGiftCodePayoutOutputDTOV1 } from "../generated/model/user-gift-code-payout-output-dto-v1";
import {
  isRialCurrency,
  remapIrrCurrencyToIrt,
} from "../_common/remap-irr-currency";

/**
 * `amount` is denominated in `currency_type`: Rial when that is IRR (converted
 * to Toman, with the meta remapped IRR → TMN so the label matches), otherwise a
 * quantity of the asset itself with the wire padding dropped.
 *
 * `value_in_irr` is always Rial, so it always converts — and because its unit
 * changed it is renamed to `value_in_irt`.
 */
export interface GiftCodePayoutNormalized extends Omit<
  UserGiftCodePayoutOutputDTOV1,
  "amount" | "value_in_irr"
> {
  amount: Irt | string;
  value_in_irt: Irt;
}

export function normalizeGiftCodePayout(
  item: UserGiftCodePayoutOutputDTOV1
): GiftCodePayoutNormalized {
  const { value_in_irr, ...rest } = item;
  const rial = isRialCurrency(item.currency_type_meta.code);

  return {
    ...rest,
    currency_type_meta: rial
      ? remapIrrCurrencyToIrt(item.currency_type_meta)
      : item.currency_type_meta,
    amount: rial ? rialToIrt(item.amount) : decimalize(item.amount).toFixed(),
    value_in_irt: rialToIrt(value_in_irr),
  };
}

export interface SearchGiftCodePayoutsNormalized extends Omit<
  SearchUserGiftCodePayoutsOutputDTOV1,
  "items"
> {
  items: GiftCodePayoutNormalized[];
}

export function normalizeSearchGiftCodePayouts(
  payload: SearchUserGiftCodePayoutsOutputDTOV1
): SearchGiftCodePayoutsNormalized {
  return { ...payload, items: payload.items.map(normalizeGiftCodePayout) };
}

export interface ApiRouterTypeMARKETINGSearchGiftCodePayoutsResponseNormalized extends Omit<
  apiRouterTypeMARKETINGSearchGiftCodePayoutsResponseSuccess,
  "data"
> {
  data: SearchGiftCodePayoutsNormalized;
}

export function normalizeApiRouterTypeMARKETINGSearchGiftCodePayoutsResponse(
  response: apiRouterTypeMARKETINGSearchGiftCodePayoutsResponseSuccess
): ApiRouterTypeMARKETINGSearchGiftCodePayoutsResponseNormalized {
  return { ...response, data: normalizeSearchGiftCodePayouts(response.data) };
}
