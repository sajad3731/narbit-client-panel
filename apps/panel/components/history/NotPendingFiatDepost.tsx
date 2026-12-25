import React from "react";
import ResultLight from "../result-light/ResultLight";
import {
  type DepositType,
  type FiatDepositDetailNormalized,
} from "@narbit/data";
import Image from "next/image";
import StatefulText from "../stateful-text/StatefulText";
import {
  formatBankCardNumber,
  formatDate,
  formatNumberWithCommas,
} from "@narbit/utils";
import { Alert, AlertDescription } from "@narbit/uikit";
import { ChevronRight, CircleAlert } from "lucide-react";
import { HistoryBackButton } from "./HistoryBackButton";

interface Props {
  info: FiatDepositDetailNormalized | undefined;
  backLink: string;
}

function formatSheba(sheba: string | null | undefined): string {
  if (!sheba) return "-";
  const raw = String(sheba);
  return raw.startsWith("IR") ? raw : `IR${raw}`;
}

const findDepositType = (type: DepositType | undefined) => {
  switch (type) {
    case "ACCOUNT_TO_ACCOUNT":
      return "حساب به حساب";

    case "CARD_TO_CARD":
      return "کارت به کارت";

    case "MANUAL":
      return "حساب به حساب";

    default:
      return "-";
  }
};

const NotPendingFiatDepost = ({ info, backLink }: Props) => {
  return (
    <div className="w-full lg:py-8">
      <div className="relative mx-auto flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-background p-4 lg:h-fit lg:max-w-[400px] lg:rounded-3xl lg:p-6">
        <div className="pointer-events-none absolute top-0 right-0 z-1 w-full">
          <ResultLight
            className={`w-full ${info?.deposit_status_type === "FAILED" ? "bg-destructive" : "bg-[#22C55E]"}`}
          />
        </div>

        <div className="relative z-2 flex w-full flex-col items-center">
          <div className="flex flex-col items-center">
            <Image
              src={"/assets/images/history/tmn-logo.webp"}
              width={40}
              height={40}
              alt="tmn-logo"
              className="h-10 w-10 rounded-full"
            />
            <div className="mt-2 flex items-center justify-center gap-x-2">
              <StatefulText
                className="text-xl font-bold text-foreground"
                showPlusIcon
              >
                {info?.amount}
              </StatefulText>
              <div className="text-xl font-bold text-foreground">تومان</div>
            </div>
            <div className="mt-2 text-sm font-medium text-muted-foreground">
              واریز تومان
            </div>
          </div>
          {info?.deposit_status_type === "FAILED" && (
            <Alert variant={"destructive"} className="mt-6 w-full" dir="rtl">
              <CircleAlert className="h-4 w-4" />
              <AlertDescription>
                درخواست شما توسط ادمین ناربیت رد شد. لطفا جهت اطلاعات بیشتر با
                پشتیبانی تماس بگیرید یا مجددا تلاش کنید.
              </AlertDescription>
            </Alert>
          )}
          <div className="mt-6 w-full">
            <DataRow
              title="مقدار واریزی"
              value={
                info?.amount
                  ? ` ${formatNumberWithCommas(info?.amount)}+ تومان`
                  : ""
              }
            />
            <DataRow
              title="روش واریز"
              value={findDepositType(info?.deposit_type)}
            />
            <DataRow
              title="حساب مبدا"
              value={
                info?.user_bank_account.card_number
                  ? formatBankCardNumber(info.user_bank_account.card_number)
                  : formatSheba(info?.user_bank_account.sheba_number)
              }
              isLtr
            />
            <DataRow
              title="زمان ثبت"
              value={info?.created_at ? formatDate(info.created_at) : "-"}
            />
          </div>
        </div>
        <div className="fixed bottom-0 left-0 w-full p-4 lg:static lg:mt-6 lg:p-0">
          <HistoryBackButton
            backLink={backLink}
            variant="outline"
            className="w-full gap-1 lg:h-14"
            data-attr="history-fiat-deposit-not-pending-back-link-leave-detail"
            id="history-fiat-deposit-not-pending-back-link-leave-detail"
          >
            <ChevronRight className="size-4 stroke-1" />
            {backLink === "/wallet" ? "بازگشت به کیف پول" : "بازگشت"}
          </HistoryBackButton>
        </div>
      </div>
    </div>
  );
};

export default NotPendingFiatDepost;

const DataRow = ({
  title,
  value,
  isLtr = false,
}: {
  title: string;
  value: string;
  isLtr?: boolean;
}) => {
  return (
    <div className="flex w-full items-center justify-between border-b border-muted py-2 last:border-none">
      <div className="text-xs font-bold text-muted-foreground">{title}</div>
      <div
        className="text-xs font-medium text-muted-foreground"
        style={isLtr ? { direction: "ltr" } : undefined}
      >
        {value}
      </div>
    </div>
  );
};
