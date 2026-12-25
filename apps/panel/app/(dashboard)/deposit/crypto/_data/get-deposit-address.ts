import type {
  ChainCodeType,
  CurrencyType,
  GetAddressRestInputDTOV1,
} from "@narbit/data";

/**
 * Builds the get-address mutation body. UI never constructs REST payloads ad hoc.
 */
export function buildGetAddressBody(
  currency: CurrencyType,
  chain: ChainCodeType
): GetAddressRestInputDTOV1 {
  return { currency, chain };
}

export function canRequestAddress(
  currency: CurrencyType | null,
  chain: ChainCodeType | null | undefined
): currency is CurrencyType {
  return currency !== null && chain != null;
}
