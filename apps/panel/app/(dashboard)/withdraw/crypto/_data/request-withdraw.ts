import type { RequestWithdrawInput } from "@narbit/data";
import {
  parseAmountInput,
  validateDestinationAddress,
  validateDestinationTag,
} from "./withdraw-options";
import type { CryptoWithdrawDraft } from "./types";

export function buildRequestWithdrawBody(
  draft: CryptoWithdrawDraft
): RequestWithdrawInput | null {
  if (!draft.currency || !draft.network) return null;
  const amount = parseAmountInput(draft.amount);
  if (!amount) return null;
  if (validateDestinationAddress(draft) || validateDestinationTag(draft)) {
    return null;
  }

  const body: RequestWithdrawInput = {
    chain: draft.network.chain,
    currency: draft.currency,
    destination_address: draft.destinationAddress.trim(),
    amount,
  };

  const tag = draft.destinationTag?.trim();
  if (tag) {
    body.destination_tag = tag;
  }

  return body;
}
