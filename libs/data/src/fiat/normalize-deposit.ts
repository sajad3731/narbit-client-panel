import { rialToIrt, type Irt } from "@narbit/utils";
import type {
  apiRouterTypeFIATGetFiatDepositDetailResponseSuccess,
  apiRouterTypeFIATSearchFiatDepositsResponseSuccess,
} from "../generated/hooks/fiat/fiat";
import type {
  FiatDepositRestOutputDTOV1,
  SearchFiatDepositsOutputDTOV1,
  FiatDepositDetailRestOutputDTOV1,
} from "../generated/model";

function maybeRialToIrt(value: string | null | undefined): Irt | null {
  return value == null ? null : rialToIrt(value);
}

export interface FiatDepositNormalized extends Omit<
  FiatDepositRestOutputDTOV1,
  "amount" | "service_fee" | "payment_service_fee"
> {
  amount: Irt;
  service_fee: Irt | null;
  payment_service_fee: Irt | null;
}

export interface FiatDepositDetailNormalized extends Omit<
  FiatDepositDetailRestOutputDTOV1,
  "amount" | "service_fee" | "payment_service_fee"
> {
  amount: Irt;
  service_fee: Irt | null;
  payment_service_fee: Irt | null;
}

export interface PaginatedFiatDepositsNormalized extends Omit<
  SearchFiatDepositsOutputDTOV1,
  "items"
> {
  items: FiatDepositNormalized[];
}

export interface FiatGetDepositDetailResponseNormalized extends Omit<
  apiRouterTypeFIATGetFiatDepositDetailResponseSuccess,
  "data"
> {
  data: FiatDepositDetailNormalized;
}

export interface FiatSearchFiatDepositsResponseNormalized extends Omit<
  apiRouterTypeFIATSearchFiatDepositsResponseSuccess,
  "data"
> {
  data: PaginatedFiatDepositsNormalized;
}

export function normalizeFiatDeposit(
  d: FiatDepositRestOutputDTOV1
): FiatDepositNormalized {
  return {
    ...d,
    amount: rialToIrt(d.amount),
    service_fee: maybeRialToIrt(d.service_fee),
    payment_service_fee: maybeRialToIrt(d.payment_service_fee),
  };
}

export function normalizeFiatDepositDetail(
  d: FiatDepositDetailRestOutputDTOV1
): FiatDepositDetailNormalized {
  return {
    ...d,
    amount: rialToIrt(d.amount),
    service_fee: maybeRialToIrt(d.service_fee),
    payment_service_fee: maybeRialToIrt(d.payment_service_fee),
  };
}

export function normalizeFiatDepositDetailResponse(
  response: apiRouterTypeFIATGetFiatDepositDetailResponseSuccess
): FiatGetDepositDetailResponseNormalized {
  return { ...response, data: normalizeFiatDepositDetail(response.data) };
}

export function normalizeFiatSearchDepositsResponse(
  response: apiRouterTypeFIATSearchFiatDepositsResponseSuccess
): FiatSearchFiatDepositsResponseNormalized {
  return {
    ...response,
    data: {
      ...response.data,
      items: response.data.items.map(normalizeFiatDeposit),
    },
  };
}
