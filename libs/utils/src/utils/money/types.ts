/**
 * Branded nominal types for monetary values.
 *
 * `Rial` is the on-the-wire unit used by every API contract.
 * `Irt` (Toman) is the in-app unit users think and read in.
 *
 * The brand is a compile-time tag — at runtime these are plain strings.
 * The string form is preserved end-to-end so very large or fractional
 * values never lose precision through `number` coercion.
 */

declare const RialBrand: unique symbol;
declare const IrtBrand: unique symbol;

export type Rial = string & { readonly [RialBrand]: void };
export type Irt = string & { readonly [IrtBrand]: void };

export type MoneyInput = string | number;
