import type { NetworkCurrencyType, VirtualMachineType } from "@narbit/data";
import { interpolate } from "./interpolate";

export interface NetworkLabelMessages {
  /** Localized virtual-machine names, keyed by VirtualMachineType. */
  vm: Record<string, string>;
  /** Template with a `{{name}}` placeholder. */
  prefix: string;
}

/** Token standard is a brand, not copy — never localized. */
const TOKEN_STANDARD_LABEL: Record<NetworkCurrencyType, string> = {
  NATIVE: "",
  ERC20: "ERC-20",
  BEP20: "BEP-20",
  TRC20: "TRC-20",
};

interface NetworkLabelSource {
  chain: string;
  network_currency_type: NetworkCurrencyType;
  virtual_machine_type: VirtualMachineType;
}

export function networkStandardLabel(
  networkCurrencyType: NetworkCurrencyType
): string {
  return TOKEN_STANDARD_LABEL[networkCurrencyType] || "";
}

export function networkVmLabel(
  messages: NetworkLabelMessages,
  vm: VirtualMachineType
): string {
  return messages.vm[vm] ?? vm;
}

/** Secondary label: the token standard, falling back to the chain code. */
export function networkDisplayName(network: NetworkLabelSource): string {
  return networkStandardLabel(network.network_currency_type) || network.chain;
}

/** Primary label: "<prefix> <virtual machine>". */
export function networkPrimaryLabel(
  messages: NetworkLabelMessages,
  network: NetworkLabelSource
): string {
  return interpolate(messages.prefix, {
    name: networkVmLabel(messages, network.virtual_machine_type),
  });
}
