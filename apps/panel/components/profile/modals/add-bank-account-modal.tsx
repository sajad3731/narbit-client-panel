"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { BadgeCheckIcon, X } from "lucide-react";
import {
  Alert,
  AlertDescription,
  Button,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Spinner,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  cn,
} from "@narbit/uikit";
import {
  useApiRouterTypeFIATAddCard,
  useApiRouterTypeFIATAddSheba,
  useApiRouterTypeFIATGetBankAccounts,
  getApiRouterTypeFIATGetBankAccountsQueryKey,
  type BankAccountOutputDTOV1,
  getApiErrorMessage,
} from "@narbit/data";
import {
  convertPersianNumberToEnglishNumber,
  digitsOnly,
  createBankLookupFromConfig,
  getBankFromCardNumber,
  getBankFromShebaNumber,
} from "@narbit/utils";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { RemoteLogoImage } from "@/components/remote-logo-image";
import { FeatureBadge } from "@/components/features";
import { useFeature } from "@/lib/features";
import { useProfileUser } from "../use-profile-user";
import { toast } from "sonner";
import ResultLight from "@/components/result-light/ResultLight";

export type AddBankAccountActiveTab = "BOTH" | "CARD_NUMBER";

interface AddBankAccountModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userUuid: string;
  onSuccess: (account: BankAccountOutputDTOV1) => void;
  activeTab?: AddBankAccountActiveTab | null;
}

const CARD_NUMBER_PLACEHOLDER = "XXXX - XXXX - XXXX - XXXX";

function formatCardInput(digits: string): string {
  if (!digits) return "";

  const groups: string[] = [];
  for (let i = 0; i < 4 && i * 4 < digits.length; i++) {
    groups.push(digits.slice(i * 4, i * 4 + 4));
  }

  return groups.join("-");
}

function getCursorAfterDigitIndex(
  formatted: string,
  digitIndex: number
): number {
  let digitsSeen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) {
      digitsSeen++;
      if (digitsSeen === digitIndex) return i + 1;
    }
  }
  return formatted.length;
}

function BankInputLogo({
  logoUrl,
  bankName,
}: {
  logoUrl: string;
  bankName: string;
}) {
  return (
    <InputGroupAddon align="inline-start" className="absolute left-3">
      <RemoteLogoImage
        src={logoUrl}
        alt={bankName}
        size={20}
        fallbackText={bankName}
      />
    </InputGroupAddon>
  );
}

export const AddBankAccountModal = React.memo(function AddBankAccountModal({
  open,
  onOpenChange,
  userUuid,
  onSuccess,
  activeTab = "BOTH",
}: AddBankAccountModalProps) {
  const [tab, setTab] = useState<"SHEBA" | "CARD">("CARD");
  // PROFILE_BANK_CARD / PROFILE_BANK_IBAN gate the two add-account methods:
  // HIDDEN removes the tab, DISABLED renders it inert with the API badge.
  const cardFeature = useFeature("PROFILE_BANK_CARD");
  const ibanFeature = useFeature("PROFILE_BANK_IBAN");
  const cardHidden = cardFeature.state.displayType === "HIDDEN";
  const cardDisabled = cardFeature.state.displayType === "DISABLED";
  const ibanHidden = ibanFeature.state.displayType === "HIDDEN";
  const ibanDisabled = ibanFeature.state.displayType === "DISABLED";
  const cardSelectable = !cardHidden && !cardDisabled;
  const ibanSelectable = !ibanHidden && !ibanDisabled;
  const [card, setCard] = useState("");
  const [sheba, setSheba] = useState("");
  const [error, setError] = useState<{
    message: string;
    type: "VALIDATION" | "ALERT";
  } | null>(null);
  const [isPendingStatusResultModalOpen, setIsPendingStatusResultModalOpen] =
    useState(false);
  const cardInputRef = useRef<HTMLInputElement>(null);

  const { kycLevel } = useProfileUser();

  const addCard = useApiRouterTypeFIATAddCard();
  const addSheba = useApiRouterTypeFIATAddSheba();
  const { data: bankAccountsConfigData } = useApiRouterTypeFIATGetBankAccounts({
    query: {
      queryKey: getApiRouterTypeFIATGetBankAccountsQueryKey(),
      staleTime: Infinity,
    },
  });

  const bankLookup = useMemo(
    () =>
      bankAccountsConfigData?.data
        ? createBankLookupFromConfig(bankAccountsConfigData.data)
        : null,
    [bankAccountsConfigData]
  );

  const cardBankInfo = useMemo(
    () => (bankLookup ? getBankFromCardNumber(card, bankLookup) : null),
    [bankLookup, card]
  );

  const shebaBankInfo = useMemo(
    () => (bankLookup ? getBankFromShebaNumber(sheba, bankLookup) : null),
    [bankLookup, sheba]
  );

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        setCard("");
        setSheba("");
        setError(null);
        setTab("CARD");
      }
      onOpenChange(next);
    },
    [onOpenChange]
  );

  const closePendingStatusResultModal = () => {
    setIsPendingStatusResultModalOpen(false);
    handleOpenChange(false);
  };

  if (tab === "CARD" && !cardSelectable && ibanSelectable) {
    setTab("SHEBA");
  } else if (tab === "SHEBA" && !ibanSelectable && cardSelectable) {
    setTab("CARD");
  }

  const isValidCard = digitsOnly(card).length === 16;
  const isValidSheba = /^(IR)?\d{24}$/i.test(
    convertPersianNumberToEnglishNumber(sheba).replace(/\s/g, "")
  );

  const handleSubmit = useCallback(() => {
    setError(null);
    if (!userUuid) return;
    if (tab === "CARD") {
      if (!isValidCard) return;
      addCard.mutate(
        {
          userUuid,
          data: { card_number: digitsOnly(card) },
        },
        {
          onSuccess: (res) => {
            if (res.data.status_type === "PENDING_FOR_CARD_NUMBER") {
              onOpenChange(false);
              setIsPendingStatusResultModalOpen(true);
            } else {
              toast.success("حساب بانکی با موفقیت اضافه شد");
              onOpenChange(false);
            }
            onSuccess(res.data);
            setCard("");
          },
          onError: (err) => {
            if (
              err?.detail &&
              "display_type" in err.detail &&
              (err.detail.display_type === "VALIDATION" ||
                err.detail.display_type === "ALERT")
            ) {
              setError({
                message: getApiErrorMessage(err, "fa", "خطا در افزودن کارت"),
                type: err.detail.display_type,
              });
            }
          },
        }
      );
      return;
    }
    if (!isValidSheba) return;
    const rawSheba = sheba.replace(/\s/g, "");
    addSheba.mutate(
      {
        userUuid,
        data: { sheba_number: "IR" + rawSheba },
      },
      {
        onSuccess: (res) => {
          if (res.data.status_type === "PENDING_FOR_SHEBA_NUMBER") {
            onOpenChange(false);
            setIsPendingStatusResultModalOpen(true);
          } else {
            toast.success("حساب بانکی با موفقیت اضافه شد");
            onOpenChange(false);
          }
          onSuccess(res.data);
          setCard("");
        },
        onError: (err) => {
          if (
            err?.detail &&
            "display_type" in err.detail &&
            (err.detail.display_type === "VALIDATION" ||
              err.detail.display_type === "ALERT")
          ) {
            setError({
              message: getApiErrorMessage(err, "fa", "خطا در افزودن شبا."),
              type: err.detail.display_type,
            });
          }
        },
      }
    );
  }, [
    userUuid,
    tab,
    card,
    sheba,
    isValidCard,
    isValidSheba,
    addCard,
    addSheba,
    onSuccess,
    onOpenChange,
  ]);

  const isPending = addCard.isPending || addSheba.isPending;

  const handleCardChange = useCallback((value: string) => {
    setCard(digitsOnly(value).slice(0, 16));
  }, []);

  const handleCardKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== "Backspace") return;

      const input = e.currentTarget;
      const start = input.selectionStart ?? 0;
      const end = input.selectionEnd ?? 0;
      if (start !== end) return;

      const formatted = formatCardInput(card);
      if (start > 0 && formatted[start - 1] === "-") {
        e.preventDefault();
        const digitIndex = digitsOnly(formatted.slice(0, start - 1)).length - 1;
        if (digitIndex < 0) return;

        const next = card.slice(0, digitIndex) + card.slice(digitIndex + 1);
        setCard(next);

        const nextFormatted = formatCardInput(next);
        const nextCursor = getCursorAfterDigitIndex(nextFormatted, digitIndex);
        requestAnimationFrame(() => {
          cardInputRef.current?.setSelectionRange(nextCursor, nextCursor);
        });
      }
    },
    [card]
  );

  const renderCardInput = () => (
    <div className="w-full">
      <InputGroup className="h-11">
        {cardBankInfo?.logoUrl ? (
          <BankInputLogo
            logoUrl={cardBankInfo.logoUrl}
            bankName={cardBankInfo.persianName}
          />
        ) : null}
        <InputGroupInput
          ref={cardInputRef}
          type="text"
          inputMode="numeric"
          placeholder={CARD_NUMBER_PLACEHOLDER}
          value={formatCardInput(card)}
          onChange={(e) => handleCardChange(e.target.value)}
          onKeyDown={handleCardKeyDown}
          id="profile-add-bank-modal-card-input-enter-card-number"
          data-attr="profile-add-bank-modal-card-input-enter-card-number"
          className={cn(
            "h-11 text-center",
            cardBankInfo && "pl-2",
            card && !isValidCard && "border-destructive",
            error && error.type === "VALIDATION" && "border-destructive"
          )}
          dir="ltr"
        />
      </InputGroup>
      {error && error.type === "VALIDATION" && (
        <p className="mt-2 w-full text-right text-xs text-destructive">
          {error.message}
        </p>
      )}
    </div>
  );

  const renderShebaInput = () => (
    <div className="w-full">
      <InputGroup
        className={cn(
          "h-11 bg-transparent! pl-3",
          sheba && !isValidSheba && "border-destructive"
        )}
      >
        {shebaBankInfo?.logoUrl ? (
          <BankInputLogo
            logoUrl={shebaBankInfo.logoUrl}
            bankName={shebaBankInfo.persianName}
          />
        ) : null}
        <div className="pr-3 text-sm font-normal text-muted-foreground">IR</div>
        <InputGroupInput
          type="text"
          inputMode="numeric"
          value={sheba}
          onChange={(e) =>
            setSheba(
              convertPersianNumberToEnglishNumber(e.target.value)
                .replace(/[^0-9]/g, "")
                .slice(0, 24)
            )
          }
          id="profile-add-bank-modal-sheba-input-enter-sheba-number"
          data-attr="profile-add-bank-modal-sheba-input-enter-sheba-number"
          className={cn(
            "h-11 border-none! bg-transparent text-center outline-transparent! outline-none! placeholder:text-center",
            error && error.type === "VALIDATION" && "border-destructive"
          )}
          dir="ltr"
        />
      </InputGroup>
      {error && error.type === "VALIDATION" && (
        <p className="mt-2 w-full text-right text-xs text-destructive">
          {error.message}
        </p>
      )}
    </div>
  );

  return (
    <>
      <DrawerOrModal
        open={open}
        onOpenChange={handleOpenChange}
        title={
          <div className="flex w-full justify-between">
            <div className="text-xl font-bold text-primary">
              {activeTab === "CARD_NUMBER"
                ? "افزودن شماره کارت"
                : "افزودن حساب جدید"}
            </div>
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
              }}
              className="flex h-6! w-6! items-center justify-center border-none! text-foreground transition-colors outline-none"
              aria-label="بستن"
              autoFocus={false}
              data-attr="profile-add-bank-modal-close-btn-close-modal"
              id="profile-add-bank-modal-close-btn-close-modal"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        }
        dialogContentClassName="max-w-[372px]"
        showCloseButton={false}
      >
        <p className="text-xs text-muted-foreground">
          {activeTab === "CARD_NUMBER"
            ? `شماره کارت ${kycLevel === "LEGAL" ? "سازمان" : "خود"} را
        وارد کنید.`
            : `شماره شبا یا شماره کارت ${kycLevel === "LEGAL" ? "سازمان" : "خود"} را
        وارد کنید.`}
        </p>
        <div className="mt-4 space-y-4">
          {activeTab === "BOTH" ? (
            <Tabs
              value={tab}
              onValueChange={(v) => {
                setTab(v as "CARD" | "SHEBA");
                setError(null);
                setCard("");
                setSheba("");
              }}
            >
              <TabsList
                dir="rtl"
                className={cn(
                  "grid w-full",
                  !cardHidden && !ibanHidden ? "grid-cols-2" : "grid-cols-1"
                )}
              >
                {!cardHidden ? (
                  <TabsTrigger
                    value="CARD"
                    disabled={cardDisabled}
                    data-attr="profile-add-bank-modal-tab-enter-card-number"
                    id="profile-add-bank-modal-tab-enter-card-number"
                  >
                    شماره کارت
                    {cardDisabled && cardFeature.state.badge ? (
                      <FeatureBadge badge={cardFeature.state.badge} />
                    ) : null}
                  </TabsTrigger>
                ) : null}
                {!ibanHidden ? (
                  <TabsTrigger
                    value="SHEBA"
                    disabled={ibanDisabled}
                    data-attr="profile-add-bank-modal-tab-enter-sheba-number"
                    id="profile-add-bank-modal-tab-enter-sheba-number"
                  >
                    شماره شبا
                    {ibanDisabled && ibanFeature.state.badge ? (
                      <FeatureBadge badge={ibanFeature.state.badge} />
                    ) : null}
                  </TabsTrigger>
                ) : null}
              </TabsList>

              {!cardHidden ? (
                <TabsContent value="CARD" className="mt-4 space-y-3">
                  {renderCardInput()}
                </TabsContent>
              ) : null}

              {!ibanHidden ? (
                <TabsContent value="SHEBA" className="mt-4 space-y-3">
                  {renderShebaInput()}
                </TabsContent>
              ) : null}
            </Tabs>
          ) : (
            renderCardInput()
          )}

          {error && error.type === "ALERT" && (
            <Alert variant="destructive" dir="rtl">
              <AlertDescription>{error.message}</AlertDescription>
            </Alert>
          )}

          <Button
            className="h-11 w-full"
            disabled={
              isPending ||
              (tab === "CARD" && (!isValidCard || !cardSelectable)) ||
              (tab === "SHEBA" && (!isValidSheba || !ibanSelectable))
            }
            onClick={handleSubmit}
            data-attr="profile-add-bank-modal-submit-btn-add-bank-account"
            id="profile-add-bank-modal-submit-btn-add-bank-account"
          >
            {isPending ? <Spinner className="h-4 w-4" /> : "افزودن"}
          </Button>
        </div>
      </DrawerOrModal>

      <PendingStatusResultModal
        open={isPendingStatusResultModalOpen}
        onClose={closePendingStatusResultModal}
      />
    </>
  );
});

const PendingStatusResultModal = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onClose}
      dialogContentClassName="max-w-[372px] px-0 overflow-hidden"
      drawerContentClassName="px-0 w-full overflow-x-hidden!"
    >
      <div className="pointer-events-none absolute top-0 right-0 z-1 w-full overflow-hidden rounded-t-3xl lg:rounded-none">
        <ResultLight className={`w-full bg-success`} />
      </div>
      <div className="relative flex w-full flex-col items-center px-4 pt-8 lg:pt-18">
        <BadgeCheckIcon className="h-16 w-16 stroke-1 text-success" />
        <div className="mt-6 text-center text-xl font-bold text-foreground">
          ثبت و درحال بررسی...
        </div>
        <div className="mt-1 max-w-[180px] text-center text-xs font-normal text-foreground">
          حساب جدید با موفقیت ثبت شد و در حال بررسی است...
        </div>

        <Button className="mt-12 w-full" onClick={onClose}>
          متوجه شدم
        </Button>
      </div>
    </DrawerOrModal>
  );
};
