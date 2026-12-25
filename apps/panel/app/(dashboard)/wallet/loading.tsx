import { WalletLoadingShell } from "./_components/wallet-loading-shell";

/**
 * Route loading UI — always skeleton for assets.
 * Empty is reserved for confirmed empty wallets after the accounts query
 * resolves, not the loading shell.
 */
export default function WalletLoading() {
  return <WalletLoadingShell assetsContent="skeleton" />;
}
