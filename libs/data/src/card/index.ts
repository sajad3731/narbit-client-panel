/**
 * @narbit/data/card — virtual card domain (Visa + Mastercard products; client
 * only; mock-backed until the backend ships `docs/visa-card-api.md`).
 */
export * from "./types";
export * from "./hooks";
export { MOCK_CARD_OTP } from "./mock-card-service";
export { useMockWalletDebit } from "../_mock/use-mock-wallet-debit";
