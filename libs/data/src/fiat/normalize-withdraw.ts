import { rialToIrt, type Irt } from "@narbit/utils";
import type {
  apiRouterTypeFIATGetFiatWithdrawDetailResponseSuccess,
  apiRouterTypeFIATSearchFiatWithdrawsResponseSuccess,
} from "../generated/hooks/fiat/fiat";
import type {
  FiatWithdrawRestOutputDTOV1,
  FiatWithdrawDetailRestOutputDTOV1,
  PaginatedFiatWithdrawsRestOutputDTOV1,
} from "../generated/model";

function maybeRialToIrt(value: string | null | undefined): Irt | null {
  return value == null ? null : rialToIrt(value);
}

export interface FiatWithdrawNormalized extends Omit<
  FiatWithdrawRestOutputDTOV1,
  "amount" | "service_fee"
> {
  amount: Irt;
  service_fee: Irt | null;
}

export interface FiatWithdrawDetailNormalized extends Omit<
  FiatWithdrawDetailRestOutputDTOV1,
  "amount" | "service_fee" | "payment_service_fee"
> {
  amount: Irt;
  service_fee: Irt | null;
  payment_service_fee: Irt | null;
}

export interface PaginatedFiatWithdrawsNormalized extends Omit<
  PaginatedFiatWithdrawsRestOutputDTOV1,
  "items"
> {
  items: FiatWithdrawNormalized[];
}

export interface FiatGetWithdrawDetailResponseNormalized extends Omit<
  apiRouterTypeFIATGetFiatWithdrawDetailResponseSuccess,
  "data"
> {
  data: FiatWithdrawDetailNormalized;
}

export interface FiatSearchFiatWithdrawsResponseNormalized extends Omit<
  apiRouterTypeFIATSearchFiatWithdrawsResponseSuccess,
  "data"
> {
  data: PaginatedFiatWithdrawsNormalized;
}

export function normalizeFiatWithdraw(
  w: FiatWithdrawRestOutputDTOV1
): FiatWithdrawNormalized {
  return {
    ...w,
    amount: rialToIrt(w.amount),
    service_fee: maybeRialToIrt(w.service_fee),
  };
}

export function normalizeFiatWithdrawDetail(
  w: FiatWithdrawDetailRestOutputDTOV1
): FiatWithdrawDetailNormalized {
  return {
    ...w,
    amount: rialToIrt(w.amount),
    service_fee: maybeRialToIrt(w.service_fee),
    payment_service_fee: maybeRialToIrt(w.payment_service_fee),
  };
}

export function normalizeFiatWithdrawDetailResponse(
  response: apiRouterTypeFIATGetFiatWithdrawDetailResponseSuccess
): FiatGetWithdrawDetailResponseNormalized {
  return { ...response, data: normalizeFiatWithdrawDetail(response.data) };
}

export function normalizeFiatSearchWithdrawsResponse(
  response: apiRouterTypeFIATSearchFiatWithdrawsResponseSuccess
): FiatSearchFiatWithdrawsResponseNormalized {
  return {
    ...response,
    data: {
      ...response.data,
      items: response.data.items.map(normalizeFiatWithdraw),
    },
  };
}
