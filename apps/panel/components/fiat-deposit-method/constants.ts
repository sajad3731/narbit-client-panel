import { CreditCard, Landmark } from "lucide-react";
import type { FeatureKey } from "@/lib/features";
import ReceiptRialImage from "../icons/ReceiptRialImage";
import { type ComponentType } from "react";

export type FiatDepositMethodKey =
  | "card-to-card"
  | "account-to-account"
  | "large-amount";

export interface FiatDepositMethodOption {
  key: FiatDepositMethodKey;
  label: string;
  description: string;
  maxAmount: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  /** Feature-toggle key gating this method: HIDDEN omits it, DISABLED makes it inert. */
  feature: FeatureKey;
}

export const FIAT_DEPOSIT_METHODS: readonly FiatDepositMethodOption[] = [
  {
    key: "card-to-card",
    label: "کارت به کارت",
    description: "کمتر از 10 دقیقه",
    maxAmount: "تا سقف 15 میلیون تومان",
    href: "/deposit/fiat/card-to-card",
    icon: CreditCard,
    feature: "DEPOSIT_FIAT_CARD",
  },
  {
    key: "account-to-account",
    label: "حساب به حساب",
    description: "سیکل‌های پایا",
    maxAmount: "سقف مجاز بانکی",
    href: "/deposit/fiat/account-to-account",
    icon: Landmark,
    feature: "DEPOSIT_FIAT_ACCOUNT",
  },
  {
    key: "large-amount",
    label: "مبالغ بالا  (واریز با پیش‌فاکتور)",
    description: "سیکل‌های پایا",
    maxAmount: "واریز مبالغ بیش از ۴۰۰ میلیون تومان",
    href: "/deposit/fiat/large-amount",
    icon: ReceiptRialImage,
    feature: "DEPOSIT_FIAT_LARGE_AMOUNTS",
  },
] as const;

export function isFiatDepositSelectorRoute(pathname: string): boolean {
  if (pathname.includes("history")) return false;
  return /\/deposit\/fiat\/?$/.test(pathname);
}
