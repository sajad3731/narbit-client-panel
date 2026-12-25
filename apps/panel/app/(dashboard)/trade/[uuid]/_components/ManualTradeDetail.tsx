import { type ReportGetManualTradeNormalized } from "@narbit/data";
import { Button, cn } from "@narbit/uikit";
import {
  ArrowLeft,
  BadgeCheck,
  BadgeX,
  ChevronRight,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import ResultLight from "@/components/result-light/ResultLight";
import { formatDate, formatNumberWithCommas } from "@narbit/utils";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { useBackStack } from "@/lib/back-stack";

const ManualTradeDetail = ({
  tradeInfo,
}: {
  tradeInfo: ReportGetManualTradeNormalized;
}) => {
  const { goBack } = useBackStack();
  const isBuy = tradeInfo.side_type === "BUY";
  return (
    <div className="bg-background md:bg-primary-foreground md:px-4 md:pt-10 md:pb-8">
      <div className="mx-auto w-full md:max-w-[419px]">
        <Button
          variant="ghost"
          size="sm"
          className="mb-2 hidden gap-1 md:flex"
          onClick={() => void goBack()}
          data-attr="trade-manual-detail-back-btn-go-back"
          id="trade-manual-detail-back-btn-go-back"
        >
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
        <div className="box-border flex min-h-[calc(100dvh-64px)] flex-col overflow-hidden md:min-h-auto md:rounded-3xl md:bg-background md:shadow-card-md">
          <div className="relative flex flex-col items-center gap-5 px-6 pt-10 pb-8">
            <div className="pointer-events-none absolute top-0 right-0 z-1 w-full">
              <ResultLight
                className={`w-full ${tradeInfo.status_type === "FAILED" ? "bg-destructive" : "bg-green-600"}`}
              />
            </div>
            {tradeInfo.status_type === "SUCCESSFUL" ? (
              <BadgeCheck className={cn("size-16 stroke-1 text-[#22C55E]")} />
            ) : (
              <BadgeX className={cn("size-16 stroke-1 text-destructive")} />
            )}
            <h2 className="relative z-10 text-xl font-bold text-foreground">
              {isBuy ? "خرید" : "فروش"}
              {tradeInfo.status_type === "SUCCESSFUL" ? "موفق" : "ناموفق"}
            </h2>
            <div className="relative z-10 flex w-full items-center gap-2">
              <div className="flex flex-1 flex-col items-center gap-2 rounded-2xl bg-primary-foreground px-3 py-4">
                <RemoteLogoImage
                  src={
                    isBuy
                      ? tradeInfo.quote_currency_meta.logo_url
                      : tradeInfo.base_currency_meta.logo_url
                  }
                  alt={
                    isBuy
                      ? tradeInfo.quote_currency_meta.code
                      : tradeInfo.base_currency_meta.code
                  }
                  fallbackText={
                    isBuy
                      ? tradeInfo.quote_currency_meta.code
                      : tradeInfo.base_currency_meta.code
                  }
                  size={32}
                  className="size-8"
                />
                <span dir="ltr" className="text-sm font-bold text-foreground">
                  {formatNumberWithCommas(
                    isBuy ? tradeInfo.quote_amount : tradeInfo.base_amount
                  )}{" "}
                  {isBuy
                    ? tradeInfo.quote_currency_meta.code
                    : tradeInfo.base_currency_meta.code}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  پرداختی
                </span>
              </div>
              <div className="absolute top-1/2 left-1/2 flex size-8 shrink-0 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-muted">
                <ArrowLeft className="size-4 text-muted-foreground" />
              </div>
              <div className="flex flex-1 flex-col items-center gap-2 rounded-2xl bg-primary-foreground px-3 py-4">
                <RemoteLogoImage
                  src={
                    isBuy
                      ? tradeInfo.base_currency_meta.logo_url
                      : tradeInfo.quote_currency_meta.logo_url
                  }
                  alt={
                    isBuy
                      ? tradeInfo.base_currency_meta.code
                      : tradeInfo.quote_currency_meta.code
                  }
                  fallbackText={
                    isBuy
                      ? tradeInfo.base_currency_meta.code
                      : tradeInfo.quote_currency_meta.code
                  }
                  size={32}
                  className="size-8"
                />
                <span dir="ltr" className="text-sm font-bold text-foreground">
                  {formatNumberWithCommas(
                    isBuy ? tradeInfo.base_amount : tradeInfo.quote_amount
                  )}{" "}
                  {isBuy
                    ? tradeInfo.base_currency_meta.code
                    : tradeInfo.quote_currency_meta.code}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  دریافتی
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-0 px-6 pt-4 pb-6">
            <DetailRow
              label="ارز پرداختی"
              value={`${isBuy ? tradeInfo.quote_currency_meta.code : tradeInfo.base_currency_meta.code} ${isBuy ? tradeInfo.quote_currency_meta.persian_name : tradeInfo.base_currency_meta.persian_name}`}
            />
            <DetailRow
              label="ارز دریافتی"
              value={`${isBuy ? tradeInfo.base_currency_meta.code : tradeInfo.quote_currency_meta.code} ${isBuy ? tradeInfo.base_currency_meta.persian_name : tradeInfo.quote_currency_meta.persian_name}`}
            />
            <DetailRow label="تاریخ" value={formatDate(tradeInfo.created_at)} />
            <DetailRow label="کارمزد" value="0" isLast />
          </div>
          <Button
            className="mx-4 mt-auto mb-4 h-12 gap-2 rounded-xl text-sm font-semibold dark:border-[#333]"
            asChild
          >
            <Link
              href="/wallet"
              data-attr="trade-manual-detail-wallet-link-go-to-wallet"
              id="trade-manual-detail-wallet-link-go-to-wallet"
            >
              <Wallet className="size-4" />
              کیف پول
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ManualTradeDetail;

function DetailRow({
  label,
  value,
  isLast,
}: {
  label: string;
  value: string;
  isLast?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between py-3",
        !isLast && "border-b border-muted"
      )}
    >
      <span className="text-xs font-medium text-foreground">{label}</span>
      <span dir="ltr" className="text-xs text-muted-foreground">
        {value}
      </span>
    </div>
  );
}
