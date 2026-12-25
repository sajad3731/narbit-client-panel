"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  AlertDescription,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Input,
  Spinner,
  Textarea,
  cn,
} from "@narbit/uikit";
import { Loader, ChevronDown } from "lucide-react";
import {
  useApiRouterTypeKYCInqueryPostalCode,
  useApiRouterTypeKYCKycAddressInfo,
} from "@narbit/data";
import { digitsOnly, isValidIranianPostalCode } from "@narbit/utils";
import { DrawerOrModal } from "@/components/drawer-or-modal";

interface ChangeAddressModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userUuid: string;
  onSuccess: () => void;
}

export const ChangeAddressModal = React.memo(function ChangeAddressModal({
  open,
  onOpenChange,
  userUuid,
  onSuccess,
}: ChangeAddressModalProps) {
  const [postalCode, setPostalCode] = useState("");
  const [addressFromApi, setAddressFromApi] = useState<string | null>(null);
  const [addressExtra, setAddressExtra] = useState("");
  const [landline, setLandline] = useState("");
  const [extraOpen, setExtraOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [postalError, setPostalError] = useState<string | null>(null);

  const inqueryPostalCode = useApiRouterTypeKYCInqueryPostalCode();
  const submitAddress = useApiRouterTypeKYCKycAddressInfo();

  const isPostalValid =
    postalCode.length === 10 && isValidIranianPostalCode(postalCode);
  const showPostalInvalid =
    postalCode.length === 10 && !isValidIranianPostalCode(postalCode);

  useEffect(() => {
    if (!open) {
      setPostalCode("");
      setAddressFromApi(null);
      setAddressExtra("");
      setLandline("");
      setError(null);
      setPostalError(null);
      setExtraOpen(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !userUuid || !isPostalValid) {
      setAddressFromApi(null);
      setPostalError(null);
      return;
    }
    let cancelled = false;
    inqueryPostalCode
      .mutateAsync({ userUuid, data: { postal_code: postalCode } })
      .then((res) => {
        if (!cancelled) {
          setAddressFromApi(res.data.address);
          setPostalError(null);
        }
      })
      .catch((err: { detail?: { message_fa?: string } }) => {
        if (!cancelled) {
          setAddressFromApi(null);
          setPostalError(err?.detail?.message_fa ?? "خطا در دریافت آدرس.");
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mutation object is unstable; refetch only on input changes
  }, [open, userUuid, postalCode, isPostalValid]);

  const handleSubmit = useCallback(() => {
    setError(null);
    if (!addressFromApi || !userUuid) return;
    submitAddress.mutate(
      {
        userUuid,
        data: {
          postal_code: postalCode,
          address: addressFromApi,
          extra_address: addressExtra.trim() || null,
          landline_number: landline.trim() || null,
        },
      },
      {
        onSuccess: () => {
          onSuccess();
          onOpenChange(false);
        },
        onError: (err: unknown) => {
          const message = (
            err as { data?: { detail?: { message_fa?: string } } }
          )?.data?.detail?.message_fa;
          setError(message ?? "خطا در ثبت آدرس.");
        },
      }
    );
  }, [
    userUuid,
    postalCode,
    addressFromApi,
    addressExtra,
    landline,
    submitAddress,
    onSuccess,
    onOpenChange,
  ]);

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title="تغییر کد پستی"
      dialogContentClassName="max-w-[372px]"
    >
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          لطفا کد پستی خود را وارد کنید.
        </p>
        <div className="relative">
          <Input
            id="profile-change-address-modal-postal-code-input-enter-postal-code"
            data-attr="profile-change-address-modal-postal-code-input-enter-postal-code"
            type="text"
            inputMode="numeric"
            placeholder="۱۲۳۴۵۶۷۸۹۰"
            value={postalCode}
            onChange={(e) =>
              setPostalCode(digitsOnly(e.target.value).slice(0, 10))
            }
            className={cn(
              "mt-1 h-11",
              (showPostalInvalid || postalError) && "border-destructive"
            )}
            maxLength={10}
            dir="rtl"
          />
          {inqueryPostalCode.isPending && (
            <span className="absolute top-5.5 left-3 -translate-y-1/2">
              <Loader className="h-4 w-4 animate-spin text-muted-foreground" />
            </span>
          )}
          {showPostalInvalid && (
            <p className="mt-1 text-xs text-destructive">کد پستی معتبر نیست.</p>
          )}
          {postalError && (
            <p className="mt-1 text-xs text-destructive">{postalError}</p>
          )}
          {addressFromApi && !inqueryPostalCode.isPending && (
            <p className="mt-2 text-xs text-muted-foreground">
              آدرس: {addressFromApi}
            </p>
          )}
        </div>

        {addressFromApi && (
          <Collapsible open={extraOpen} onOpenChange={setExtraOpen}>
            <CollapsibleTrigger className="mt-6 flex w-full justify-between text-xs text-foreground">
              توضیحات تکمیلی آدرس
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  extraOpen && "rotate-180"
                )}
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-3 pt-2">
              <Textarea
                placeholder="توضیحات را اینجا وارد کنید..."
                value={addressExtra}
                onChange={(e) => setAddressExtra(e.target.value)}
                className="mt-1 min-h-20"
                dir="rtl"
              />
            </CollapsibleContent>
          </Collapsible>
        )}

        {error && (
          <Alert variant="destructive" dir="rtl">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button
          className="h-11 w-full"
          disabled={!addressFromApi || submitAddress.isPending}
          onClick={handleSubmit}
          data-attr="profile-change-address-modal-submit-btn-save-address"
          id="profile-change-address-modal-submit-btn-save-address"
        >
          {submitAddress.isPending ? <Spinner className="h-4 w-4" /> : "ثبت"}
        </Button>
      </div>
    </DrawerOrModal>
  );
});
