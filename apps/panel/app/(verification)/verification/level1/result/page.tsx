"use client";

import React, { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button, Spinner } from "@narbit/uikit";
import { BadgeCheck, ChevronLeft, CircleUser, ListTodo } from "lucide-react";
import {
  useApiRouterTypeUSERGetUser,
  getApiRouterTypeUSERGetUserQueryOptions,
  getApiRouterTypeUSERGetUserQueryKey,
} from "@narbit/data";
import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import moment from "jalali-moment";
import { formatPhoneNumberForDisplay } from "@narbit/utils";
import { useFiatDepositMethodModal } from "@/components/fiat-deposit-method";

const RESULT_STATUSES = ["success", "pending", "failed"] as const;
type ResultStatus = (typeof RESULT_STATUSES)[number];

export default function VerificationLevel1ResultPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const status: ResultStatus | null =
    statusParam && RESULT_STATUSES.includes(statusParam as ResultStatus)
      ? (statusParam as ResultStatus)
      : null;

  sessionStorage.removeItem("kyc_level1_submitted");

  const user = useAuthStore((s) => s.user);
  const userUuid = user?.id ?? getStoredUserUuid();
  const queryClient = useQueryClient();
  const { data: userApiResponse, isLoading: isUserLoading } =
    useApiRouterTypeUSERGetUser(userUuid ?? "", {
      query: {
        queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid ?? undefined),
        enabled: !!userUuid && !!status,
      },
    });

  // Prefetch user so data is ready when status is present
  useEffect(() => {
    if (userUuid && status) {
      void queryClient.prefetchQuery(
        getApiRouterTypeUSERGetUserQueryOptions(userUuid)
      );
    }
  }, [queryClient, userUuid, status]);

  const apiUser = userApiResponse?.data;

  const displayName = [apiUser?.first_name, apiUser?.last_name]
    .filter(Boolean)
    .join(" ");
  const phoneNumber = apiUser?.phone_number
    ? formatPhoneNumberForDisplay(apiUser?.phone_number)
    : "—";
  const nationalCode = apiUser?.national_code ?? "—";

  const dateOfBirth = apiUser?.date_of_birth
    ? moment(apiUser?.date_of_birth).locale("fa").format("jYYYY/jMM/jDD")
    : "—";

  const handleGoHome = () => {
    router.push("/");
  };

  const { open: openFiatDepositMethodModal } = useFiatDepositMethodModal();

  const handleGoDeposit = () => {
    openFiatDepositMethodModal();
  };

  // Only render page when status is filled (success | pending | failed)
  if (!status) {
    return (
      <div
        className="flex flex-1 flex-col items-center justify-center gap-4"
        dir="rtl"
      >
        <Spinner className="h-8 w-8 text-primary" />
        <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col justify-between" dir="rtl">
      <div
        style={{
          position: "absolute",
          top: "-408px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "496px",
          height: "496px",
          backgroundColor: status === "success" ? "#22c55e" : "#FF5C00",
          borderRadius: "50%",
          filter: "blur(70px)",
          zIndex: 0,
        }}
        aria-hidden="true"
      />
      <div className="flex w-full flex-1 flex-col items-center">
        {status === "success" ? (
          <BadgeCheck
            className={`mt-16 h-16 w-16 text-green-500`}
            strokeWidth={0.5}
          />
        ) : (
          <ListTodo
            className={`mt-16 h-16 w-16 text-orange-600`}
            strokeWidth={0.5}
          />
        )}
        {status === "success" ? (
          <h1 className="mt-4 text-xl font-bold text-foreground">
            احراز هویت موفق
          </h1>
        ) : (
          <h1 className="mt-4 text-xl font-bold text-foreground">
            در صف انتظار بررسی ...
          </h1>
        )}
        {isUserLoading ? (
          <div className="flex w-full items-center justify-center gap-2 py-8">
            <Spinner className="h-6 w-6 text-primary" />
            <span className="text-sm text-muted-foreground">
              در حال بارگذاری...
            </span>
          </div>
        ) : (
          <div className="mt-4 w-full rounded-lg bg-muted p-4">
            {displayName && (
              <div className="mb-4 flex items-center gap-2">
                <CircleUser
                  className="h-6 w-6 shrink-0 text-muted-foreground"
                  strokeWidth={1}
                />
                <p className="text-sm font-bold wrap-break-word text-foreground">
                  {displayName}
                </p>
              </div>
            )}
            <div className="flex gap-2 text-right">
              <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-lg bg-white/80 p-2 dark:bg-zinc-950">
                <p className="text-sm text-foreground">تاریخ تولد</p>
                <p className="text-sm text-muted-foreground">{dateOfBirth}</p>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-lg bg-white/80 p-2 dark:bg-zinc-950">
                <p className="text-sm text-foreground">کد ملی</p>
                <p className="text-sm text-muted-foreground">{nationalCode}</p>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-lg bg-white/80 p-2 dark:bg-zinc-950">
                <p className="text-sm text-foreground">شماره موبایل</p>
                <p className="text-sm text-muted-foreground">{phoneNumber}</p>
              </div>
            </div>
          </div>
        )}
        <p className="mt-4 max-w-[216px] text-center text-xs text-foreground lg:pb-6">
          {status === "success"
            ? "به جمع کاربران ناربیت خوش آمدید!"
            : "نتیجه احراز هویت در سریع ترین زمان ممکن از طریق پیامک به شما اطلاع داده می‌شود."}
        </p>
      </div>
      <div className="mt-auto flex flex-col gap-2">
        {status === "success" ? (
          <>
            <Button
              size="lg"
              className="h-12 w-full"
              onClick={handleGoHome}
              data-attr="kyc-level1-result-btn-go-to-dashboard"
              id="kyc-level1-result-btn-go-to-dashboard"
            >
              شروع کار با پنل
              <ChevronLeft className="h-4 w-4 stroke-1" />
            </Button>
            <Button
              size="lg"
              variant={"outline"}
              className="h-12 w-full"
              onClick={handleGoDeposit}
              data-attr="kyc-level1-result-btn-start-deposit"
              id="kyc-level1-result-btn-start-deposit"
            >
              شروع واریز
              <ChevronLeft className="h-4 w-4 stroke-1" />
            </Button>
          </>
        ) : (
          <Button
            size="lg"
            className="h-12 w-full"
            onClick={handleGoHome}
            data-attr="kyc-level1-result-btn-go-to-dashboard"
            id="kyc-level1-result-btn-go-to-dashboard"
          >
            شروع کار با پنل
            <ChevronLeft className="h-4 w-4 stroke-1" />
          </Button>
        )}
      </div>
    </div>
  );
}
