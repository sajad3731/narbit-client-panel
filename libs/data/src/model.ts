/**
 * @narbit/data/model — pure generated OpenAPI types (no fetch, no React Query).
 * Safe for RSC, Edge, and shared libs.
 */
export * from "./generated/model";

/**
 * Compat aliases for OpenAPI / Orval renames so existing apps keep compiling
 * during the tags-split migration.
 */
export type { CurrencyMeta as CurrencyMetaDTO } from "./generated/model";
export type { SearchOTCTradesOutputDTOV1 as OTCTradeListOutputDTOV1 } from "./generated/model";
export type { OtcSearchTradesParams as OtcListTradesParams } from "./generated/model";
export type { ActivationStatusType as NarbitDomainLibModelsTypesAuthTypesActivationStatusType } from "./generated/model";
