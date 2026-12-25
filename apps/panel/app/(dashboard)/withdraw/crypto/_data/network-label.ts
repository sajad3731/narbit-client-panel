/**
 * Route binding for the shared network-label helpers: supplies this flow's
 * label dictionary so components can call them with a network alone.
 */
import type {
  NetworkCurrencyType,
  VirtualMachineType,
  WithdrawNetworkOptionNormalized,
} from "@narbit/data";
import {
  networkDisplayName as sharedNetworkDisplayName,
  networkPrimaryLabel as sharedNetworkPrimaryLabel,
  networkStandardLabel,
  networkVmLabel,
} from "../../../_shared/crypto-flow";
import { messages } from "./messages";
import type { CryptoWithdrawNetworkSelection } from "./types";

type NetworkLabelSource = Pick<
  WithdrawNetworkOptionNormalized | CryptoWithdrawNetworkSelection,
  "virtual_machine_type" | "network_currency_type" | "chain"
>;

export { networkStandardLabel };

export function networkVmLabelFa(vm: VirtualMachineType): string {
  return networkVmLabel(messages.networkLabels, vm);
}

export function networkDisplayName(network: NetworkLabelSource): string {
  return sharedNetworkDisplayName(network);
}

export function networkPrimaryLabel(network: NetworkLabelSource): string {
  return sharedNetworkPrimaryLabel(messages.networkLabels, network);
}

export { isSameNetwork, networkKey } from "../../../_shared/crypto-flow";

export type { NetworkCurrencyType };
