import { irtToRial, limitByPrecision, type Irt } from "@narbit/utils";
import type { RequestWithdrawRestInputDTOV1 } from "../generated/model";
import { isRialCurrency } from "../_common/remap-irr-currency";

export type RequestWithdrawInput = Omit<
  RequestWithdrawRestInputDTOV1,
  "amount"
> & {
  amount: Irt | string | number;
};

/**
 * Serializes a crypto withdraw request body.
 * When `currency` is IRR, `amount` is treated as Toman and converted to Rial.
 * Non-IRR amounts are canonicalized (trailing zeros stripped).
 */
export function serializeRequestWithdrawBody(
  body: RequestWithdrawInput
): RequestWithdrawRestInputDTOV1 {
  if (!isRialCurrency(body.currency)) {
    return {
      ...body,
      amount: limitByPrecision(body.amount),
    };
  }

  return {
    ...body,
    amount: irtToRial(body.amount),
  };
}
