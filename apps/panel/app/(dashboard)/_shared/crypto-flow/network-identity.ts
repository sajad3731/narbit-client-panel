interface NetworkIdentity {
  chain: string;
  network_type: string;
}

/**
 * A chain alone does not identify a network — the same chain can appear as
 * MAINNET and TESTNET. Select and compare on the pair the list is keyed by.
 */
export function networkKey(network: NetworkIdentity): string {
  return `${network.chain}-${network.network_type}`;
}

export function isSameNetwork(
  a: NetworkIdentity | null | undefined,
  b: NetworkIdentity | null | undefined
): boolean {
  if (!a || !b) return false;
  return networkKey(a) === networkKey(b);
}
