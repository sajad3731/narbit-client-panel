import { Button } from "@narbit/uikit";
import { ArrowUpLeft, ReceiptText } from "lucide-react";

/** Landing page with every coin's per-network fee, minimums and KYC caps. */
const CRYPTO_FEES_URL = `${process.env.NEXT_PUBLIC_LANDING_URL ?? ""}/faq/crypto-fees`;

interface CryptoFeesLinkProps {
  flow: "deposit" | "withdraw";
  /**
   * `compact` sits in the mobile shell header next to the back button;
   * `card` sits in the desktop sidebar above the key points.
   */
  variant: "compact" | "card";
}

const copy = {
  deposit: {
    title: "حداقل و حداکثر واریز رمزارز",
    description: "حداقل واریز و تأییدیه هر شبکه و سقف هر سطح",
  },
  withdraw: {
    title: "کارمزد، حداقل و حداکثر برداشت",
    description: "جدول کارمزد و حداقل برداشت هر شبکه و سقف هر سطح",
  },
} as const;

/**
 * Opens the fee table in a new tab so the half-filled wizard — and its
 * session draft — stays where the user left it.
 */
export function CryptoFeesLink({ flow, variant }: CryptoFeesLinkProps) {
  const analyticsId = `${flow}-crypto-fees-link-go-to-fee-table`;
  const linkProps = {
    href: CRYPTO_FEES_URL,
    target: "_blank",
    rel: "noopener",
    "data-attr": analyticsId,
    "data-ph-capture-attribute-placement": variant,
  };

  if (variant === "compact") {
    return (
      <Button
        variant="secondary"
        size="sm"
        className="h-8! gap-1.5 px-3 text-xs lg:hidden"
        asChild
      >
        <a {...linkProps} id={`${analyticsId}-compact`}>
          <ReceiptText className="h-4 w-4" />
          کارمزد و محدودیت‌ها
        </a>
      </Button>
    );
  }

  return (
    <a
      {...linkProps}
      id={`${analyticsId}-card`}
      className="group flex w-full items-center gap-3 rounded-2xl border bg-background p-4 transition-colors hover:border-foreground/20 hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-foreground">
        <ReceiptText className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-foreground">
          {copy[flow].title}
        </span>
        <span className="mt-1 block text-[11px] leading-5 font-normal text-muted-foreground">
          {copy[flow].description}
        </span>
      </span>
      <ArrowUpLeft
        aria-hidden
        className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
      />
      <span className="sr-only">(در صفحه جدید باز می‌شود)</span>
    </a>
  );
}
