/**
 * Gift card types, under domain names, over the generated `card-service`
 * models. Money is decimal strings (see `docs/MONEY.md`). Face values are in
 * the country's currency; prices and debits are USDT.
 */
import type {
  CreateGiftCardOrderRestInputDTOV1,
  GiftCardBrandCountryOutputDTOV1,
  GiftCardBrandDetailOutputDTOV1,
  GiftCardBrandOutputDTOV1,
  GiftCardCategoryType,
  GiftCardCodeMaskedOutputDTOV1,
  GiftCardCountryOutputDTOV1,
  GiftCardDenominationOutputDTOV1,
  GiftCardDiscountTargetType,
  GiftCardOrderDetailOutputDTOV1,
  GiftCardOrderIntentOutputDTOV1,
  GiftCardOrderOutputDTOV1,
  GiftCardOrderQuoteOutputDTOV1,
  GiftCardOrderStatusHistoryOutputDTOV1,
  QuoteGiftCardOrderRestInputDTOV1,
  RequestGiftCardOrderOTPRestInputDTOV1,
  RevealedGiftCardCodeOutputDTOV1,
  RevealGiftCardCodesRestInputDTOV1,
  ServiceRequestActorType,
  ServiceRequestStatusType,
} from "../generated/model";

export type { GiftCardCategoryType, GiftCardDiscountTargetType };
export type GiftCardBrandDTO = GiftCardBrandOutputDTOV1;
export type GiftCardBrandDetailDTO = GiftCardBrandDetailOutputDTOV1;
/** A country a brand is sold in, with the face value range it sells there. */
export type GiftCardBrandCountryDTO = GiftCardBrandCountryOutputDTOV1;
export type GiftCardCodeMaskedDTO = GiftCardCodeMaskedOutputDTOV1;
export type GiftCardCountryDTO = GiftCardCountryOutputDTOV1;
export type GiftCardDenominationDTO = GiftCardDenominationOutputDTOV1;
export type GiftCardOrderDTO = GiftCardOrderOutputDTOV1;
export type GiftCardOrderDetailDTO = GiftCardOrderDetailOutputDTOV1;
export type GiftCardOrderIntentDTO = GiftCardOrderIntentOutputDTOV1;
export type GiftCardOrderQuoteDTO = GiftCardOrderQuoteOutputDTOV1;
export type GiftCardOrderStatus = ServiceRequestStatusType;
export type GiftCardOrderStatusChangeDTO =
  GiftCardOrderStatusHistoryOutputDTOV1;
/** Who cancelled an order. */
export type GiftCardOrderActor = ServiceRequestActorType;
export type QuoteGiftCardOrderInput = QuoteGiftCardOrderRestInputDTOV1;
export type CreateGiftCardOrderInput = CreateGiftCardOrderRestInputDTOV1;
export type RequestGiftCardOrderOtpInput =
  RequestGiftCardOrderOTPRestInputDTOV1;

/** Plain secrets. Screen-local only: never cache, persist, log or put in a URL. */
export type RevealedGiftCardCodeDTO = RevealedGiftCardCodeOutputDTOV1;

export interface RevealGiftCardCodesInput extends RevealGiftCardCodesRestInputDTOV1 {
  orderUuid: string;
}

export interface GiftCardCategory {
  id: GiftCardCategoryType;
  nameFa: string;
  nameEn: string;
}

/** No endpoint serves these: the enum is fixed, so the labels live here. */
export const GIFT_CARD_CATEGORIES: readonly GiftCardCategory[] = [
  { id: "GAMES", nameFa: "بازی", nameEn: "Gaming" },
  { id: "APPS", nameFa: "اپلیکیشن", nameEn: "Apps" },
  { id: "ONLINE_PAYMENT", nameFa: "پرداخت آنلاین", nameEn: "Online payment" },
  { id: "ENTERTAINMENT", nameFa: "سرگرمی", nameEn: "Entertainment" },
  { id: "SHOPPING", nameFa: "خرید", nameEn: "Shopping" },
  { id: "TRAVEL", nameFa: "سفر", nameEn: "Travel" },
];

/** Country with the display fields the API leaves to the client. */
export interface GiftCardRegion {
  code: string;
  nameFa: string;
  nameEn: string;
  currency: string;
  /** Emoji flag; decorative only — always rendered next to the name. */
  flag: string;
}

export interface ListGiftCardBrandsParams {
  country_code?: string;
  category_types?: GiftCardCategoryType[];
  search?: string;
}

export interface ListGiftCardOrdersParams {
  page?: number;
  page_size?: number;
}
