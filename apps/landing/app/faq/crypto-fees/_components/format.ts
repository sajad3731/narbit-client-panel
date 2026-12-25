import { decimalize, formatAmountDisplay } from "@narbit/utils";
import {
  CHAIN_LABELS,
  type NetworkCurrencyConfig,
  networkConfigs,
} from "./constants";
import {
  currencyDirectory,
  fallbackCurrency,
  type CurrencyInfo,
} from "./currency-directory";
import {
  NETWORK_LABELS,
  type ReferenceNetwork,
  referenceNetworks,
} from "./reference-networks";

export interface NetworkFeeRow {
  id: string;
  standard: string;
  chainName: string;
  minimumDeposit: string;
  minimumWithdraw: string;
  withdrawFee: string;
  requiredConfirmations: number;
  depositActive: boolean;
  withdrawActive: boolean;
}

export interface CryptoFeeRow extends CurrencyInfo {
  /** Any network open for deposit or withdraw. */
  isActive: boolean;
  /**
   * Narbit's configs; for an unsupported coin, the reference networks with
   * both rails closed. Empty only when neither source knows the coin.
   */
  networks: NetworkFeeRow[];
}

const toNetworkRow = (config: NetworkCurrencyConfig): NetworkFeeRow => {
  const label = CHAIN_LABELS[config.virtualMachineType];
  const live = config.statusType === "ACTIVE";
  return {
    id: `${config.virtualMachineType}-${config.networkCurrencyType}`,
    standard:
      config.networkCurrencyType === "NATIVE"
        ? label.standard
        : config.networkCurrencyType,
    chainName: label.name,
    minimumDeposit: config.minimumDeposit,
    minimumWithdraw: config.minimumWithdraw,
    withdrawFee: config.withdrawFee,
    requiredConfirmations: config.requiredConfirmations,
    depositActive: live && config.depositStatusType === "ACTIVE",
    withdrawActive: live && config.withdrawStatusType === "ACTIVE",
  };
};

/** Reference values for a coin Narbit does not support: both rails closed. */
const toReferenceRow = ([
  network,
  withdrawFee,
  requiredConfirmations,
  minimumDeposit,
  minimumWithdraw,
]: ReferenceNetwork): NetworkFeeRow => {
  const label = NETWORK_LABELS[network] ?? { standard: network, name: "" };
  return {
    id: network,
    standard: label.standard,
    chainName: label.name,
    minimumDeposit,
    minimumWithdraw,
    withdrawFee,
    requiredConfirmations,
    depositActive: false,
    withdrawActive: false,
  };
};

const openRails = (n: NetworkFeeRow) =>
  Number(n.depositActive) + Number(n.withdrawActive);

/**
 * Every coin in the directory plus any configured coin it lacks. Order:
 * active coins (in config order), then configured-but-closed coins, then
 * coins Narbit does not support (in directory order, filled from
 * reference-networks with deposit and withdraw inactive). Within a coin, the
 * networks with more open rails come first.
 */
export function buildFeeRows(): CryptoFeeRow[] {
  const byCode = new Map<string, NetworkFeeRow[]>();
  for (const config of networkConfigs) {
    const list = byCode.get(config.currencyType) ?? [];
    list.push(toNetworkRow(config));
    byCode.set(config.currencyType, list);
  }

  const directory = new Map(currencyDirectory.map((c) => [c.code, c]));
  const configured: CryptoFeeRow[] = [...byCode].map(([code, networks]) => {
    networks.sort((a, b) => openRails(b) - openRails(a));
    return {
      ...(directory.get(code) ?? fallbackCurrency(code)),
      isActive: networks.some((n) => openRails(n) > 0),
      networks,
    };
  });

  const unsupported: CryptoFeeRow[] = currencyDirectory
    .filter((c) => !byCode.has(c.code))
    .map((c) => ({
      ...c,
      isActive: false,
      networks: (referenceNetworks[c.code] ?? []).map(toReferenceRow),
    }));

  return [
    ...configured.filter((r) => r.isActive),
    ...configured.filter((r) => !r.isActive),
    ...unsupported,
  ];
}

/** Coin amount without trailing zeros, fa-IR grouped. */
export function formatCryptoAmount(value: string) {
  return formatAmountDisplay(decimalize(value).toFixed());
}

export function isZeroAmount(value: string) {
  return decimalize(value).isZero();
}

const join = (parts: string[]) =>
  parts.length < 2
    ? (parts[0] ?? "")
    : `${parts.slice(0, -1).join("، ")} و ${parts[parts.length - 1]}`;

/**
 * One "how much is the X withdraw fee" FAQ per active coin, written from the
 * same rows as the table so the answer cannot drift from it. These are the
 * long-tail queries people actually search ("کارمزد برداشت تتر").
 */
export function buildCoinFaqs(rows: CryptoFeeRow[]) {
  return rows
    .filter((row) => row.isActive)
    .map((row) => {
      const unit = (value: string) =>
        `${formatCryptoAmount(value)} ${row.code}`;
      const withdraw = row.networks.filter((n) => n.withdrawActive);
      const deposit = row.networks.filter((n) => n.depositActive);

      const withdrawText =
        withdraw.length > 0
          ? join(
              withdraw.map(
                (n) =>
                  `روی شبکه ${n.standard} کارمزد ${unit(n.withdrawFee)} و حداقل برداشت ${unit(n.minimumWithdraw)} است`
              )
            ) + "."
          : `برداشت ${row.persianName} در حال حاضر غیرفعال است.`;
      const depositText =
        deposit.length > 0
          ? ` واریز ${row.persianName} بدون کارمزد ناربیت روی ${join(
              deposit.map(
                (n) => `شبکه ${n.standard} با حداقل ${unit(n.minimumDeposit)}`
              )
            )} امکان‌پذیر است.`
          : "";

      return {
        id: `coin-${row.code.toLowerCase()}`,
        question: `کارمزد برداشت ${row.persianName} (${row.code}) در ناربیت چقدر است؟`,
        answer: `${withdraw.length > 0 ? `برداشت ${row.persianName} ` : ""}${withdrawText}${depositText}`,
      };
    });
}
