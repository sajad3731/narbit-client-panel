"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, cn } from "@narbit/uikit";
import { CreditCard, History, Landmark, Wallet } from "lucide-react";
import { SuccessCardDecoration } from "../[uuid]/_components/success-card-decoration";
import type { DepositFlowKind } from "../_data/platform-account";
import { historyHref } from "@/app/(dashboard)/history/_lib/search-params";

interface AwaitingContent {
  title: string;
  description: string;
  icon: React.ReactNode;
}

function getAwaitingContent(flow: DepositFlowKind): AwaitingContent {
  if (flow === "account-to-account") {
    return {
      title: "حساب به حساب",
      description:
        "مبلغ واریزی شما تا حداکثر ۳۰ دقیقه پس از اولین سیکل پایا به حساب اضافه می‌شود.",
      icon: <Landmark className="size-16" strokeWidth={1} />,
    };
  }
  return {
    title: "کارت به کارت",
    description:
      "پس از واریز موفق، حداکثر تا ۳۰ دقیقه مبلغ به حساب شما افزوده می‌شود.",
    icon: (
      <div className="relative">
        <CreditCard className="size-16" strokeWidth={1} />
        <CreditCard
          className="absolute -right-1 -bottom-1 size-8 fill-background"
          strokeWidth={1.2}
        />
      </div>
    ),
  };
}

function DepositAwaitingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const flow: DepositFlowKind =
    searchParams.get("flow") === "account-to-account"
      ? "account-to-account"
      : "card-to-card";

  const { title, description, icon } = getAwaitingContent(flow);

  return (
    <div className="mx-auto w-full max-w-[1040px] md:pt-8">
      <div className="mx-auto w-full md:max-w-[404px]">
        <div
          className="relative isolate flex min-h-svh flex-col gap-4 overflow-hidden bg-background p-6 md:min-h-auto md:rounded-3xl md:shadow-card-md"
          dir="rtl"
        >
          <SuccessCardDecoration />
          <div className="relative z-10 my-auto flex flex-col items-center gap-4 py-4 md:mt-20">
            <div
              className={cn(
                "flex size-16 items-center justify-center rounded-full text-orange-600"
              )}
            >
              {icon}
            </div>

            <div className="flex flex-col items-center gap-1 text-center">
              <h1 className="text-xl leading-7 font-bold tracking-[-0.6px] text-foreground">
                {title}
              </h1>
              <p className="max-w-[260px] text-center text-xs leading-4 font-medium text-foreground">
                {description}
              </p>
            </div>

            <p className="relative z-10 text-center text-[10px] leading-4 text-muted-foreground">
              در غیر این صورت با پشتیبانی تماس بگیرید.
            </p>
          </div>

          <div className="relative z-10 mt-auto flex flex-col gap-2.5 md:mt-10">
            <Button
              size="lg"
              className="h-14 w-full gap-1"
              onClick={() => router.push("/wallet")}
              data-attr="deposit-fiat-awaiting-btn-go-to-wallet"
              id="deposit-fiat-awaiting-btn-go-to-wallet"
            >
              <Wallet className="size-4" strokeWidth={1.75} />
              بازگشت به کیف پول
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="h-14 w-full gap-1"
              onClick={() => router.push(historyHref("deposit", "fiat"))}
              data-attr="deposit-fiat-awaiting-btn-go-to-history"
              id="deposit-fiat-awaiting-btn-go-to-history"
            >
              <History className="size-4" strokeWidth={1.75} />
              تاریخچه واریز
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DepositAwaitingPage() {
  return (
    <Suspense fallback={null}>
      <DepositAwaitingContent />
    </Suspense>
  );
}
