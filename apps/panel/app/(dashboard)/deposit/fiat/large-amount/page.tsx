"use client";

import { useIsMobile } from "@narbit/uikit/hooks/use-mobile";
import { decimalize, formatDate, formatNumberWithCommas } from "@narbit/utils";
import { useRef, useState } from "react";
import GuideModal from "./_components/GuideModal";
import Link from "next/link";
import { FeatureGuard } from "@/components/features";
import { useReactToPrint } from "react-to-print";
import { invoiceFont } from "@/components/invoice-font/invoice-font";
import Invoice from "./_components/Invoice";
import { useProfileUser } from "@/components/profile";
import {
  Alert,
  AlertDescription,
  Button,
  Input,
  Skeleton,
} from "@narbit/uikit";
import {
  ChevronRight,
  CircleHelp,
  Info,
  Loader2,
  ReceiptText,
} from "lucide-react";
import {
  FiatTransferType,
  useApiRouterTypeFIATSearchPlatformBankAccounts,
} from "@narbit/data";
import { useBackStack } from "@/lib/back-stack";

const tips = [
  "شماره حساب مبدأ باید حتماً به نام خودتان باشد و در ناربیت ثبت شده باشد. در غیر این صورت، مبلغ به حساب ناربیت شما واریز نخواهد شد و برای بازگشت وجه به حساب مبدا، لازم است با پشتیبانی تماس بگیرید.",
  "لطفا برای مقادیر کمتر از ۴۰۰ میلیون تومان از درگاه بانکی استفاده کنید.",
];

const FiatDepositLargeAmountsPage = () => {
  const { goBack } = useBackStack();
  const isMobile = useIsMobile();
  const [amount, setAmount] = useState("");
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const { fullName, nationalCode, userUuid } = useProfileUser();
  const [isPrinting, setIsPrinting] = useState(false);

  const today = new Date();

  const { isLoading, isError, refetch, data } =
    useApiRouterTypeFIATSearchPlatformBankAccounts(userUuid);

  const platformAccounts = data?.data.items.filter(
    (item) =>
      item.fiat_transfer_type === FiatTransferType.DEPOSIT &&
      (item.transfer_method_type === "ACCOUNT_TO_ACCOUNT" ||
        item.transfer_method_type === "MANUAL")
  );

  const platformAccountsSorted = platformAccounts
    ? [...platformAccounts].sort(
        (a, b) =>
          Number(b.transfer_method_type === "ACCOUNT_TO_ACCOUNT") -
          Number(a.transfer_method_type === "ACCOUNT_TO_ACCOUNT")
      )
    : [];

  const closeGuideModal = () => {
    setIsGuideModalOpen(false);
  };

  const isLessThanMinAmount = decimalize(amount.replace(/,/g, "")).lessThan(
    400_000_000
  );

  const invoiceRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: invoiceRef,
    documentTitle: `Narbit-Invoice`,
    onBeforePrint: async () => {
      await Promise.all([
        document.fonts.load("400 16px Vazirmatn"),
        document.fonts.load("700 16px Vazirmatn"),
      ]);
      await document.fonts.ready;
    },
    onAfterPrint: () => setIsPrinting(false),
    onPrintError: () => setIsPrinting(false),
    pageStyle: `
        @page { size: A4; margin: 0mm; }
        body { font-family: ${invoiceFont.style.fontFamily}, sans-serif; direction: rtl; }
        * {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          color-adjust: exact !important;
        }
      `,
  });

  const handlePrintClick = () => {
    setIsPrinting(true);
    handlePrint();
  };

  if (
    isError ||
    (!isLoading && !platformAccounts) ||
    platformAccounts?.length === 0
  ) {
    return (
      <Alert variant="destructive" dir="rtl">
        <AlertDescription className="flex items-center justify-between gap-3">
          <span>دریافت اطلاعات حساب مقصد با خطا مواجه شد.</span>
          <Button size="sm" variant="secondary" onClick={() => void refetch()}>
            تلاش مجدد
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <FeatureGuard feature="DEPOSIT_FIAT_LARGE_AMOUNTS">
      <div className="mx-auto w-full pt-4 md:max-w-[410px] lg:px-4 lg:pt-8">
        <div className="flex w-full items-center justify-between px-4 lg:px-0">
          <Button
            variant={"ghost"}
            size={isMobile ? "sm" : "default"}
            className="bg-transparent! px-0!"
            onClick={() => {
              void goBack();
            }}
          >
            <ChevronRight className="h-4 w-4" />
            بازگشت
          </Button>
          <Button
            variant={"ghost"}
            className="h-5! w-5! bg-transparent! p-0! lg:h-6! lg:w-6!"
            onClick={() => {
              setIsGuideModalOpen(true);
            }}
          >
            <CircleHelp className="h-5! w-5! text-muted-foreground lg:h-6! lg:w-6!" />
          </Button>
        </div>

        {isLoading ? (
          <Loading />
        ) : (
          <div className="mt-4 flex h-[calc(100dvh-68px)] w-full flex-col rounded-3xl bg-background px-4 pb-4 lg:h-fit lg:p-6">
            <div className="text-xl font-bold text-foreground">مبالغ بالا</div>

            <div className="mt-6 text-sm font-medium text-foreground">
              مبلغ واریزی
            </div>

            <div className="mt-2 flex h-10 w-full items-center gap-x-2 rounded-md border border-input pl-3">
              <Input
                className="h-full flex-1 border-none! bg-transparent! pl-3 text-sm font-normal text-foreground outline-transparent! outline-none!"
                placeholder="مبلغ مورد نظر خود را وارد کنید"
                value={amount}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9]/g, "");
                  setAmount(formatNumberWithCommas(value));
                }}
              />
              <div className="text-sm font-normal text-primary">تومان</div>
            </div>

            {amount && isLessThanMinAmount && (
              <div className="mt-2 text-sm font-medium text-destructive">
                مبلغ باید بالای 400 میلیون تومان باشد
              </div>
            )}

            <div className="mt-6 text-sm font-semibold text-foreground">
              نکات مهم:
            </div>

            <div className="mt-4 flex w-full flex-col gap-y-3">
              {tips.map((item, index) => (
                <div key={index} className="flex w-full items-start gap-x-2">
                  <Info className="text-brand h-4 w-4 shrink-0" />
                  <div className="text-xs font-normal text-foreground">
                    {item}
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden">
              <Invoice
                ref={invoiceRef}
                data={{
                  invoiceId: "1",
                  date: formatDate(today.toISOString(), {}),
                  amount: decimalize(amount.replace(/,/g, "").trim())
                    .mul(10)
                    .toFixed(),
                  fullName: fullName,
                  nationalId: nationalCode,
                  bankAccountNumber: platformAccountsSorted[0]?.account_number,
                  sheba: platformAccountsSorted[0]?.sheba_number,
                }}
              />
            </div>

            <div className="mt-auto w-full lg:mt-20">
              <Button
                className="w-full"
                disabled={amount === "" || isLessThanMinAmount}
                onClick={handlePrintClick}
              >
                {isPrinting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ReceiptText className="h-4 w-4" />
                )}
                {isPrinting ? "در حال آماده‌سازی..." : " دریافت پیش فاکتور"}
              </Button>
              <Link
                href={"/deposit/fiat/large-amount/result"}
                className="mt-2.5! inline-block w-full"
              >
                <Button
                  variant={"secondary"}
                  className="w-full"
                  disabled={amount === "" || isLessThanMinAmount}
                >
                  واریز کردم
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>

      <GuideModal isOpen={isGuideModalOpen} onClose={closeGuideModal} />
    </FeatureGuard>
  );
};

export default FiatDepositLargeAmountsPage;

const Loading = () => {
  return (
    <div className="mt-4 flex h-[calc(100dvh-68px)] w-full flex-col rounded-3xl bg-background px-4 pb-4 lg:h-fit lg:p-6">
      <div className="text-xl font-bold text-foreground">مبالغ بالا</div>

      <Skeleton className="h-5 w-20 rounded-full" />

      <Skeleton className="mt-2 h-10 w-full rounded-md" />

      <div className="mt-6 text-sm font-semibold text-foreground">
        نکات مهم:
      </div>

      <div className="mt-4 flex w-full flex-col gap-y-3">
        {[1, 2].map((item) => (
          <div key={item} className="flex w-full items-start gap-x-2">
            <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
            <Skeleton className="h-10 flex-1 rounded-lg" />
          </div>
        ))}
      </div>

      <div className="mt-auto w-full lg:mt-20">
        <Skeleton className="mt-2 h-10 w-full rounded-md" />
        <Skeleton className="mt-2.5 h-10 w-full rounded-md" />
      </div>
    </div>
  );
};
