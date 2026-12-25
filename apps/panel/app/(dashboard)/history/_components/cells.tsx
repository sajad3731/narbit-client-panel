import StatefulText from "@/components/stateful-text/StatefulText";
import { cn } from "@narbit/uikit";
import { decimalize, formatDate } from "@narbit/utils";
import { STATUS_LABEL } from "../_lib/status";
import { CoinLogo } from "./CoinLogo";
import type { StatusGroup } from "../_lib/search-params";

export const TMN_LOGO = "/assets/images/history/tmn-logo.webp";

/** Rounds to the currency's tick size (`precision` is e.g. "0.0001"). */
export function formatAmount(
  amount: string | number | null | undefined,
  precision?: string | number | null
): string {
  if (amount == null || amount === "") return "";
  const value = decimalize(amount);
  return precision == null
    ? value.toFixed()
    : value.toDP(decimalize(precision).dp()).toFixed();
}

export function formatToman(
  amount: string | number | null | undefined
): string {
  if (amount == null || amount === "") return "";
  return decimalize(amount).toFixed(0);
}

const STATUS_TONE: Record<StatusGroup, string> = {
  success: "text-green-500",
  failed: "text-red-500 dark:text-red-400",
  pending: "text-muted-foreground",
};

export function Pill({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "rounded-full bg-secondary px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        className
      )}
    >
      {children}
    </span>
  );
}

/** `label` names a status more precisely than its group; the tone stays the group's. */
export function StatusPill({
  status,
  label,
}: {
  status: StatusGroup;
  label?: string;
}) {
  return (
    <Pill className={STATUS_TONE[status]}>{label ?? STATUS_LABEL[status]}</Pill>
  );
}

export function SidePill({ isBuy }: { isBuy: boolean }) {
  return (
    <Pill
      className={isBuy ? "text-green-500" : "text-red-500 dark:text-red-400"}
    >
      {isBuy ? "خرید" : "فروش"}
    </Pill>
  );
}

export function CurrencyCell({
  logo,
  name,
  code,
}: {
  logo: string | null | undefined;
  name: string;
  code?: string;
}) {
  return (
    <>
      <CoinLogo src={logo} size={24} />
      <span className="text-xs font-medium text-foreground">{name}</span>
      {code && (
        <span className="text-xs font-medium text-muted-foreground">
          {code}
        </span>
      )}
    </>
  );
}

export function AmountCell({ code, amount }: { code: string; amount: string }) {
  return (
    <>
      <span className="text-xs font-medium text-foreground">{code}</span>
      <StatefulText className="text-foreground">{amount}</StatefulText>
    </>
  );
}

export function MutedCell({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-xs font-medium text-muted-foreground">
      {children}
    </span>
  );
}

export function DateCell({ value }: { value: string | null | undefined }) {
  return <MutedCell>{value ? formatDate(value) : "-"}</MutedCell>;
}

export { CoinLogo };
