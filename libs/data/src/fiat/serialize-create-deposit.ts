import { irtToRial, type Irt } from "@narbit/utils";
import type { CreateManualDepositRestInputDTOV1 } from "../generated/model";

export type CreateManualDepositInputIrt = Omit<
  CreateManualDepositRestInputDTOV1,
  "amount"
> & {
  amount: Irt | string | number;
};

export function serializeCreateManualDepositBody(
  body: CreateManualDepositInputIrt
): CreateManualDepositRestInputDTOV1 {
  return {
    ...body,
    amount: irtToRial(body.amount),
  };
}
