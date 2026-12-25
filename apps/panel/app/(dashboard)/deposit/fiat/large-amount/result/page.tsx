"use client";

import ResultLight from "@/components/result-light/ResultLight";
import { useIsMobile } from "@narbit/uikit/hooks/use-mobile";
import Link from "next/link";
import { FeatureGuard } from "@/components/features";
import { Button } from "@narbit/uikit";
import { ChevronRight, Wallet } from "lucide-react";
import ReceiptRialImage from "@/components/icons/ReceiptRialImage";
import { useBackStack } from "@/lib/back-stack";

const FiatDepositLargeAmountsResultPage = () => {
  const isMobile = useIsMobile();
  const { goBack } = useBackStack();

  return (
    <FeatureGuard feature="DEPOSIT_FIAT_LARGE_AMOUNTS">
      <div className="mx-auto w-full md:max-w-[410px] lg:px-4 lg:pt-8">
        <div className="hidden w-full items-center justify-between px-4 lg:flex lg:px-0">
          <Button
            variant={"ghost"}
            size={isMobile ? "sm" : "default"}
            className="bg-transparent! px-0!"
            onClick={() => void goBack("/deposit/fiat/large-amount")}
          >
            <ChevronRight className="h-4 w-4" />
            بازگشت
          </Button>
        </div>
        <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-background px-4 pb-4 lg:mt-4 lg:h-fit lg:rounded-3xl lg:p-6">
          <div className="pointer-events-none absolute top-0 right-0 z-1 w-full">
            <ResultLight className={`w-full bg-[#FF5C00]`} />
          </div>
          <div className="flex w-full flex-col items-center pt-[30vh] lg:pt-20">
            <div className="flex flex-col items-center">
              <ReceiptRialImage className="text-[#FF5C00]" />
              <div className="mt-4 text-xl font-bold text-foreground">
                واریز مبالغ بالا
              </div>
              <div className="mt-2 max-w-[260px] text-center text-xs font-medium text-foreground">
                پس از واریز موفق، حداکثر تا ۳۰ دقیقه مبلغ به حساب شما افزوده
                می‌شود.
              </div>

              <div className="mt-4 text-xs font-normal text-muted-foreground">
                در غیر این صورت با پشتیبانی تماس بگیرید.
              </div>
            </div>
          </div>
          <Link href={"/wallet"} className="mt-auto w-full lg:mt-32">
            <Button className="w-full">
              <Wallet className="h-4 w-4" />
              بازگشت به کیف پول
            </Button>
          </Link>
        </div>
      </div>
    </FeatureGuard>
  );
};

export default FiatDepositLargeAmountsResultPage;
