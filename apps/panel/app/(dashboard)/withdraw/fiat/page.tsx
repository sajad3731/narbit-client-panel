"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button, Spinner } from "@narbit/uikit";
import {
  type BankAccountItemOutputDTOV1,
  AccountType,
  ActivationStatusType,
  CurrencyType,
  KYCLevelType,
  useApiRouterTypeFIATRequestInstantWithdrawSerialized,
  useApiRouterTypeFIATConfirmInstantWithdraw,
  useApiRouterTypeFIATGetUserLimitationsNormalized,
  useApiRouterTypeFIATSearchBankAccounts,
  useApiRouterTypeFIATSearchFiatConfigs,
  useApiRouterTypeAUTHENTICATIONSendTotpByUser,
  useLedgerGetUserBalance,
  getApiErrorDetail,
} from "@narbit/data";
import {
  type Irt,
  compareIrt,
  isUnlimitedLimit,
  isZeroIrt,
  maxIrt,
  rialToIrt,
  subIrt,
} from "@narbit/utils";
import { extractApiErrorMessage } from "@/lib/api/error-message";
import { useBackStack } from "@/lib/back-stack";
import { resolveOtpExpiryTimestamp } from "@/lib/auth/flow-utils";
import {
  invalidateFiatWithdrawHistory,
  invalidateUserBalances,
  invalidateUserLimitations,
} from "@/lib/api";
import { useProfileUser } from "@/components/profile";
import { KycRequiredSheet } from "@/components/kyc-required-sheet";
import { useOfflineGate } from "@/components/offline-gate";
import { WithdrawHeader } from "./_components/withdraw-header";
import { AmountCard } from "./_components/amount-card";
import { BankAccountSelect } from "./_components/bank-account-select";
import { SummarySection } from "./_components/summary-section";
import { EmptyState } from "./_components/empty-state";
import { OtpSheet } from "./_components/otp-sheet";
import {
  EMPTY_DRAFT,
  type WithdrawDraft,
  type WithdrawFeeConfig,
} from "./_data/types";
import { selectInstantWithdrawConfig } from "./_data/fiat-config";
import { ALERT_ANCHOR } from "@/lib/announcements/anchor-keys";

export default function WithdrawFiatPage() {
  const offline = useOfflineGate();
  const router = useRouter();
  const { goBack } = useBackStack();
  const queryClient = useQueryClient();
  const {
    userUuid,
    phoneNumber,
    kycLevel,
    isLoading: isLoadingProfile,
  } = useProfileUser();

  const [draft, setDraft] = useState<WithdrawDraft>(EMPTY_DRAFT);
  const [otpOpen, setOtpOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<null | string>(null);
  const [signature, setSignature] = useState("");
  const [nonceCode, setNonceCode] = useState("");
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(null);

  const {
    data: bankAccountsData,
    isLoading: isLoadingAccounts,
    refetch: refetchAccounts,
  } = useApiRouterTypeFIATSearchBankAccounts(userUuid);

  const { data: balanceData, isLoading: isLoadingBalance } =
    useLedgerGetUserBalance(userUuid, CurrencyType.IRR, AccountType.TRADE);

  const { data: limitationsData, isLoading: isLoadingLimitations } =
    useApiRouterTypeFIATGetUserLimitationsNormalized(userUuid);

  const { data: fiatConfigsData, isLoading: isLoadingConfigs } =
    useApiRouterTypeFIATSearchFiatConfigs(userUuid);

  const { mutateAsync: requestWithdraw, isPending: isRequestingWithdraw } =
    useApiRouterTypeFIATRequestInstantWithdrawSerialized();

  const { mutateAsync: confirmWithdraw, isPending: isConfirmingWithdraw } =
    useApiRouterTypeFIATConfirmInstantWithdraw();

  const { isPending: isSendingTotp } =
    useApiRouterTypeAUTHENTICATIONSendTotpByUser();

  const isSubmitting =
    isRequestingWithdraw || isConfirmingWithdraw || isSendingTotp;
  const totpSentRef = useRef(false);

  const requiresKyc = !isLoadingProfile && kycLevel === KYCLevelType.BASIC;

  const balanceToman = useMemo<Irt>(() => {
    const available = balanceData?.data?.available;
    return available ? rialToIrt(available) : ("0" as Irt);
  }, [balanceData]);

  const dailyLimitToman = useMemo<Irt | null>(() => {
    const limitations = limitationsData?.data;
    if (!limitations) return "0" as Irt;
    if (isUnlimitedLimit(limitations.fiat_maximum_withdraw_amount_24h_irt)) {
      return null;
    }
    return maxIrt(
      "0",
      subIrt(
        limitations.fiat_maximum_withdraw_amount_24h_irt,
        limitations.fiat_withdraw_total_amount_24h_irt
      )
    );
  }, [limitationsData]);

  // The IRR/INSTANT row — this screen calls the instant withdraw endpoints, so
  // no other transfer method's minimum or fee schedule applies here.
  const withdrawConfig = useMemo(
    () => selectInstantWithdrawConfig(fiatConfigsData?.data?.items),
    [fiatConfigsData]
  );

  const minWithdrawToman = useMemo<Irt>(
    () => rialToIrt(withdrawConfig?.minimum_withdraw_amount ?? "0"),
    [withdrawConfig]
  );

  const payaLimit = useMemo<Irt>(
    () => rialToIrt(withdrawConfig?.paya_transfer_limit ?? "0"),
    [withdrawConfig]
  );

  // Fee = amount × withdraw_fee_percent, clamped to [min, max] fee. Config fee
  // amounts are in Rial → convert to Toman; the percent is a 0–1 ratio.
  const feeConfig = useMemo<WithdrawFeeConfig>(
    () => ({
      percent: withdrawConfig?.withdraw_fee_percent ?? "0",
      minToman: rialToIrt(withdrawConfig?.minimum_withdraw_fee_amount ?? "0"),
      maxToman: rialToIrt(withdrawConfig?.maximum_withdraw_fee_amount ?? "0"),
    }),
    [withdrawConfig]
  );

  const accounts = useMemo<BankAccountItemOutputDTOV1[]>(() => {
    const items = bankAccountsData?.data?.items ?? [];
    return items.filter((a) => a.status_type === ActivationStatusType.ACTIVE);
  }, [bankAccountsData]);

  const hasAccounts = accounts.length > 0;
  const isLoadingPage =
    isLoadingAccounts ||
    isLoadingBalance ||
    isLoadingLimitations ||
    isLoadingConfigs;

  const handleBack = useCallback(() => {
    void goBack("/wallet");
  }, [goBack]);

  const handleAmountChange = useCallback((amount: Irt | null) => {
    setDraft((prev) => ({ ...prev, amountToman: amount }));
  }, []);

  const handleAccountSelect = useCallback(
    (account: BankAccountItemOutputDTOV1) => {
      setDraft((prev) => ({ ...prev, destinationAccount: account }));
    },
    []
  );

  const handleOtpSheetOpenChange = useCallback((open: boolean) => {
    setOtpOpen(open);
    if (!open) {
      setSignature("");
      setNonceCode("");
      setOtpExpiresAt(null);
      totpSentRef.current = false;
    }
    setOtpError(null);
  }, []);

  const handleOtpConfirm = useCallback(
    async (totpCode: string) => {
      if (!signature || !nonceCode || totpCode.length !== 6) return;
      setSubmitError(null);
      try {
        const response = await confirmWithdraw({
          userUuid,
          data: {
            signature,
            nonce_code: nonceCode,
            totp_code: totpCode,
          },
        });
        handleOtpSheetOpenChange(false);
        // The confirm debits IRT, consumes daily allowance, and adds a history
        // row. Not awaited — the detail page renders none of these and the
        // navigation should not wait on refetches this screen discards.
        void invalidateUserBalances(queryClient, userUuid);
        void invalidateUserLimitations(queryClient, userUuid);
        void invalidateFiatWithdrawHistory(queryClient, userUuid);
        router.push(`/withdraw/fiat/${response.data.fiat_withdraw_uuid}`);
      } catch (err) {
        if (getApiErrorDetail(err)?.display_type === "ALERT") {
          setSubmitError(
            getApiErrorDetail(err)?.message_fa ??
              "خطا در تأیید و ثبت برداشت. لطفاً دوباره تلاش کنید."
          );
        } else if (
          getApiErrorDetail(err)?.display_type === "VALIDATION" &&
          getApiErrorDetail(err)?.argument === "totp_code"
        ) {
          setOtpError(
            getApiErrorDetail(err)?.message_fa ?? "کد وارد شده نامعتبر است"
          );
        }
      }
    },
    [
      signature,
      nonceCode,
      confirmWithdraw,
      userUuid,
      queryClient,
      router,
      handleOtpSheetOpenChange,
    ]
  );

  const isPayaLimitError =
    kycLevel !== "VIP" &&
    kycLevel !== "LEGAL" &&
    compareIrt(draft.amountToman, payaLimit) > 0;

  const canSubmit =
    draft.destinationAccount !== null &&
    draft.amountToman !== null &&
    !isZeroIrt(draft.amountToman) &&
    (isZeroIrt(minWithdrawToman) ||
      compareIrt(draft.amountToman, minWithdrawToman) >= 0) &&
    compareIrt(draft.amountToman, balanceToman) <= 0 &&
    (dailyLimitToman === null ||
      compareIrt(draft.amountToman, dailyLimitToman) <= 0) &&
    !isPayaLimitError;

  const handleCta = useCallback(async () => {
    if (!canSubmit || !draft.destinationAccount || !draft.amountToman) return;

    setSubmitError(null);
    try {
      const response = await requestWithdraw({
        userUuid,
        data: {
          user_bank_account_uuid: draft.destinationAccount.bank_account_uuid,
          amount: draft.amountToman,
        },
      });
      setSignature(response.data.signature);
      setNonceCode(response.data.nonce_code);
      setOtpExpiresAt(resolveOtpExpiryTimestamp(response.data.expires_in));
      setOtpOpen(true);
    } catch (err) {
      setSubmitError(
        extractApiErrorMessage(
          err,
          "خطا در ثبت درخواست برداشت. لطفاً دوباره تلاش کنید."
        )
      );
    }
  }, [canSubmit, draft, requestWithdraw, userUuid]);

  return (
    <div
      className="mx-auto w-full max-w-[412px]"
      data-alert-anchor={ALERT_ANCHOR.WITHDRAW_FORM}
    >
      <WithdrawHeader onBack={handleBack} />
      <div className="overflow-hidden rounded-3xl border-border/70 bg-background p-4 md:p-6 lg:shadow-card-md">
        <div className="flex flex-col gap-5" dir="rtl">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              برداشت تومان
            </h1>
            <p className="text-xs text-muted-foreground">
              مقدار برداشت و حساب مقصد را وارد کنید.
            </p>
          </div>

          {isLoadingPage ? (
            <div className="flex min-h-80 items-center justify-center">
              <Spinner className="size-6 text-muted-foreground" />
            </div>
          ) : !hasAccounts ? (
            <EmptyState onAccountAdded={() => void refetchAccounts()} />
          ) : (
            <>
              <AmountCard
                amountToman={draft.amountToman}
                onAmountChange={handleAmountChange}
                balanceToman={balanceToman}
                dailyLimitToman={dailyLimitToman}
                minWithdrawToman={minWithdrawToman}
                isPayaLimitError={isPayaLimitError}
                payaLimit={payaLimit}
              />

              <BankAccountSelect
                selectedAccountUuid={
                  draft.destinationAccount?.bank_account_uuid ?? null
                }
                onSelect={handleAccountSelect}
              />
            </>
          )}
        </div>

        {hasAccounts && !isLoadingPage && (
          <div className="fixed bottom-0 left-0 w-full p-4 md:static md:p-0">
            <div className="mt-8" dir="rtl">
              <SummarySection
                amountToman={draft.amountToman}
                dailyLimitToman={dailyLimitToman}
                feeConfig={feeConfig}
              />

              {submitError && (
                <p className="mt-2 text-xs text-destructive">{submitError}</p>
              )}
            </div>

            <Button
              size="lg"
              className="mt-4 h-10 w-full md:h-14"
              onClick={() => void handleCta()}
              disabled={!canSubmit || isSubmitting || offline.isOffline}
              data-attr="withdraw-fiat-submit-btn-request-withdraw"
              id="withdraw-fiat-submit-btn-request-withdraw"
            >
              {isRequestingWithdraw ? (
                <Spinner className="size-4" />
              ) : (
                "درخواست برداشت"
              )}
            </Button>
            {offline.notice}
          </div>
        )}
      </div>

      <OtpSheet
        open={otpOpen}
        onOpenChange={handleOtpSheetOpenChange}
        phoneNumber={phoneNumber}
        expiresAt={otpExpiresAt}
        onConfirm={(otpCode) => void handleOtpConfirm(otpCode)}
        onResend={handleCta}
        isSubmitting={isSubmitting}
        otpError={otpError}
        setOtpError={setOtpError}
      />

      <KycRequiredSheet open={requiresKyc} />
    </div>
  );
}
