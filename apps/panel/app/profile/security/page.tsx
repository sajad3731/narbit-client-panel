"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Label,
  PasswordInput,
  Spinner,
  cn,
} from "@narbit/uikit";
import {
  ChevronLeft,
  type LucideIcon,
  ShieldPlus,
  LockKeyhole,
  History,
  TabletSmartphone,
  ShieldCheck,
  EyeOff,
  Eye,
  CircleAlert,
  Fingerprint,
  KeyRound,
  ScanFace,
} from "lucide-react";
import {
  ActivationStatusType,
  getApiErrorDetail,
  getApiErrorMessage,
  getApiRouterTypeUSERGetUserQueryKey,
  resolveDisplayType,
  useApiRouterTypeAUTHENTICATIONDisable2fa,
} from "@narbit/data";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useProfileUser } from "@/components/profile";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@narbit/utils";
import { useBiometric } from "@/lib/native";
import {
  passkeyMessages,
  usePasskeyAvailability,
  usePasskeys,
} from "@/lib/passkey";
import { BiometricDisableSheet } from "./_components/BiometricDisableSheet";

interface SecurityItem {
  key: string;
  title: string;
  href: string;
  icon: LucideIcon;
}

const SECURITY_ITEMS: ReadonlyArray<SecurityItem> = [
  {
    key: "two-factor",
    title: "ورود دو عاملی",
    href: "/profile/security/two-factor",
    icon: ShieldPlus,
  },
  {
    key: "change-password",
    title: "تغییر رمز عبور",
    href: "/profile/security/change-password",
    icon: LockKeyhole,
  },
  {
    key: "activity",
    title: "تاریخچه فعالیت‌ها",
    href: "/profile/security/activity",
    icon: History,
  },
  {
    key: "sessions",
    title: "دستگاه‌های متصل",
    href: "/profile/security/sessions",
    icon: TabletSmartphone,
  },
];

export default function ProfileSecurityPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { apiUser, isLoading, userUuid } = useProfileUser();
  const is2FAActive =
    apiUser?.two_factor_status === ActivationStatusType.ACTIVE;
  const disable2fa =
    useApiRouterTypeAUTHENTICATIONDisable2fa(SUPPRESS_ERROR_TOAST);

  // Biometric login is app-only: `isSupported` is false in a browser, which
  // keeps the row (and its routes) off the website entirely.
  const {
    isSupported: isBiometricSupported,
    isLoading: isBiometricLoading,
    isEnabled: isBiometricEnabled,
    capability: biometricCapability,
    copy: biometricCopy,
    credential: biometricCredential,
    invalidate: invalidateBiometric,
  } = useBiometric(userUuid);
  const [isBiometricSheetOpen, setIsBiometricSheetOpen] = useState(false);

  // Passkeys are web-only and fail closed on the toggle; the active/activate
  // status comes from the server list, not the local hint.
  const { isAvailable: isPasskeyAvailable } = usePasskeyAvailability();
  const { items: passkeyItems, list: passkeyList } = usePasskeys(
    isPasskeyAvailable ? userUuid : null
  );
  const isPasskeyStatusUnknown = passkeyList.isLoading || passkeyList.isError;

  const [isDisableModalOpen, setIsDisableModalOpen] = useState(false);
  const [disableStep, setDisableStep] = useState<"ask" | "credentials">("ask");
  const [disablePassword, setDisablePassword] = useState("");
  const [disableOtp, setDisableOtp] = useState("");
  const [disableError, setDisableError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const isDisablePending = disable2fa.isPending;

  useEffect(() => {
    router.prefetch("/profile/security/change-password");
    router.prefetch("/profile/security/activity");
    router.prefetch("/profile/security/sessions");
    router.prefetch("/profile/security/two-factor");
  }, [router]);

  useEffect(() => {
    if (isBiometricSupported) router.prefetch("/profile/security/biometric");
  }, [isBiometricSupported, router]);

  useEffect(() => {
    if (isPasskeyAvailable) router.prefetch("/profile/security/passkeys");
  }, [isPasskeyAvailable, router]);

  // Design order: two-factor, biometric (app) or passkey (web), then the
  // always-present items. The two never show together: passkeys are hidden
  // inside the app WebView.
  const securityItems = useMemo<ReadonlyArray<SecurityItem>>(() => {
    const extra: SecurityItem[] = [];
    if (!isBiometricLoading && isBiometricSupported) {
      extra.push({
        key: "biometric",
        title: biometricCopy.menuTitle,
        href: "/profile/security/biometric",
        icon: biometricCapability.kind === "face" ? ScanFace : Fingerprint,
      });
    }
    if (isPasskeyAvailable) {
      extra.push({
        key: "passkey",
        title: passkeyMessages.menuTitle,
        href: "/profile/security/passkeys",
        icon: KeyRound,
      });
    }
    if (extra.length === 0) return SECURITY_ITEMS;
    return [SECURITY_ITEMS[0], ...extra, ...SECURITY_ITEMS.slice(1)];
  }, [
    biometricCapability.kind,
    biometricCopy.menuTitle,
    isBiometricLoading,
    isBiometricSupported,
    isPasskeyAvailable,
  ]);

  const handleBiometricDisabled = useCallback(() => {
    invalidateBiometric();
    toast.success(biometricCopy.disabledToast);
  }, [biometricCopy.disabledToast, invalidateBiometric]);

  const handleDisableModalOpenChange = useCallback(
    (open: boolean) => {
      if (!open && isDisablePending) return;
      setIsDisableModalOpen(open);
      if (!open) {
        setDisableStep("ask");
        setDisablePassword("");
        setDisableOtp("");
        setDisableError(null);
      }
    },
    [isDisablePending]
  );

  const handleDisable2FA = useCallback(() => {
    setDisableError(null);
    if (!userUuid || disableOtp.length !== 6 || !disablePassword) return;

    disable2fa.mutate(
      { userUuid, data: { password: disablePassword, totp_code: disableOtp } },
      {
        onSuccess: () => {
          void queryClient.invalidateQueries({
            queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid),
          });
          setIsDisableModalOpen(false);
          setDisableStep("ask");
          setDisablePassword("");
          setDisableOtp("");
          toast.success("ورود دو عاملی غیرفعال شد.");
        },
        onError: (err) => {
          // The mutation opts out of the global error toast, so every failure
          // has to surface inline here, not only ALERT/VALIDATION ones.
          const displayType = resolveDisplayType(getApiErrorDetail(err));
          const fallback = "خطا در غیرفعال‌سازی.";
          setDisableError(
            displayType === "ALERT" || displayType === "VALIDATION"
              ? getApiErrorMessage(err, "fa", fallback)
              : fallback
          );
        },
      }
    );
  }, [disable2fa, disableOtp, disablePassword, queryClient, userUuid]);

  return (
    <div
      className="mx-auto flex w-[calc(100vw-32px)] max-w-[686px] flex-col gap-6 py-2 lg:px-4"
      dir="rtl"
    >
      <p className="text-xl font-bold text-foreground">امنیت و رمز عبور</p>

      {/* Navigation items */}
      <nav className="flex flex-col" aria-label="امنیت و رمز عبور">
        {securityItems.map(({ key, title, href, icon: Icon }) =>
          key === "biometric" && isBiometricEnabled ? (
            <button
              key={key}
              type="button"
              className="flex w-full items-center gap-3 py-4 text-right"
              onClick={() => setIsBiometricSheetOpen(true)}
              data-attr="profile-security-biometric-btn-open-disable-biometric"
              id="profile-security-biometric-btn-open-disable-biometric"
            >
              <Icon className="h-6 w-6 stroke-1 text-muted-foreground" />
              <span className="truncate text-xs font-medium text-foreground">
                {title}
              </span>
              <div className="mr-auto flex items-center gap-2">
                <p className="flex items-center gap-2 text-xs font-medium text-green-500">
                  <ShieldCheck className="h-4 w-4" />
                  فعال
                </p>
                <ChevronLeft className="h-4 w-4 stroke-1 text-muted-foreground" />
              </div>
            </button>
          ) : key === "two-factor" && is2FAActive ? (
            <button
              key={key}
              type="button"
              className="flex w-full items-center gap-3 py-4 text-right"
              onClick={() => {
                setDisableError(null);
                setDisableStep("ask");
                setDisableOtp("");
                setDisablePassword("");
                setIsDisableModalOpen(true);
              }}
              data-attr="profile-security-two-factor-btn-open-disable-2fa"
              id="profile-security-two-factor-btn-open-disable-2fa"
            >
              <Icon className="h-6 w-6 stroke-1 text-muted-foreground" />
              <span className="truncate text-xs font-medium text-foreground">
                {title}
              </span>
              <div className="mr-auto flex items-center gap-2">
                {!isLoading && (
                  <p className="flex items-center gap-2 text-xs font-medium text-green-500">
                    <ShieldCheck className="h-4 w-4" />
                    فعال
                  </p>
                )}
                <ChevronLeft className="h-4 w-4 stroke-1 text-muted-foreground" />
              </div>
            </button>
          ) : (
            <Link
              key={key}
              href={href}
              className={cn("flex items-center gap-3 py-4")}
              data-attr="profile-security-menu-link-go-to-security-item"
              id={`profile-security-menu-link-go-to-security-item-${key}`}
              data-ph-capture-attribute-item={key}
            >
              <Icon className="h-6 w-6 stroke-1 text-muted-foreground" />
              <span className="truncate text-xs font-medium text-foreground">
                {title}
              </span>
              <div className="mr-auto flex items-center gap-2">
                {key === "two-factor" &&
                  !isLoading &&
                  (is2FAActive ? (
                    <p className="flex items-center gap-2 text-xs font-medium text-green-500">
                      <ShieldCheck className="h-4 w-4" />
                      فعال
                    </p>
                  ) : (
                    <p className="rounded-full bg-orange-600 px-2 py-0.5 text-xs font-medium text-background">
                      فعال سازی
                    </p>
                  ))}

                {key === "biometric" && (
                  <p className="rounded-full bg-orange-600 px-2 py-0.5 text-xs font-medium text-background">
                    فعال سازی
                  </p>
                )}

                {key === "passkey" &&
                  !isPasskeyStatusUnknown &&
                  (passkeyItems.length > 0 ? (
                    <p className="flex items-center gap-2 text-xs font-medium text-green-500">
                      <ShieldCheck className="h-4 w-4" />
                      فعال
                    </p>
                  ) : (
                    <p className="rounded-full bg-orange-600 px-2 py-0.5 text-xs font-medium text-background">
                      فعال سازی
                    </p>
                  ))}

                <ChevronLeft className="h-4 w-4 stroke-1 text-muted-foreground" />
              </div>
            </Link>
          )
        )}
      </nav>

      {isBiometricSupported && biometricCredential && (
        <BiometricDisableSheet
          open={isBiometricSheetOpen}
          onOpenChange={setIsBiometricSheetOpen}
          copy={biometricCopy}
          userUuid={userUuid}
          credentialUuid={biometricCredential.credentialUuid}
          onDisabled={handleBiometricDisabled}
        />
      )}

      <DrawerOrModal
        open={isDisableModalOpen}
        onOpenChange={handleDisableModalOpenChange}
        title={
          disableStep === "ask"
            ? "ورود دو عاملی شما فعال است."
            : "غیرفعال سازی ورود دو عاملی"
        }
        dialogContentClassName="max-w-[382px]"
      >
        {disableStep === "ask" ? (
          <div className="space-y-4" dir="rtl">
            <div className="">
              <p className="text-sm text-muted-foreground">
                حساب شما با ورود دو عاملی ایمن شده است.
              </p>
              <p className="text-sm text-muted-foreground">
                آیا میخواهید آن را غیر فعال کنید؟
              </p>
            </div>
            <div className="mt-6 flex flex-col gap-2">
              <Button
                className="flex-1"
                onClick={() => setIsDisableModalOpen(false)}
                disabled={isDisablePending}
                data-attr="profile-security-disable-2fa-btn-cancel-disable"
                id="profile-security-disable-2fa-btn-cancel-disable"
              >
                بازگشت
              </Button>
              <Button
                variant="ghost"
                className="flex-1 text-destructive"
                onClick={() => {
                  setDisableError(null);
                  setDisableStep("credentials");
                }}
                disabled={isDisablePending}
                data-attr="profile-security-disable-2fa-btn-start-disable"
                id="profile-security-disable-2fa-btn-start-disable"
              >
                غیرفعال سازی
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4" dir="rtl">
            <div>
              <Label className="text-sm font-medium">رمز عبور فعلی</Label>
              <div className="relative mt-1">
                <PasswordInput
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                  className="h-10"
                  showPassword={showPassword}
                  checkEnglishKeyboard
                  id="profile-security-disable-2fa-password-input-enter-password"
                  data-attr="profile-security-disable-2fa-password-input-enter-password"
                />
                <button
                  type="button"
                  className="absolute end-3 top-2"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  data-attr="profile-security-disable-2fa-password-visibility-btn-toggle-password"
                  id="profile-security-disable-2fa-password-visibility-btn-toggle-password"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium">کد ورود دو عاملی</Label>
              <InputOTP
                maxLength={6}
                pattern={REGEXP_LOCALIZED_DIGITS}
                className="w-full"
                value={disableOtp}
                onChange={(value) =>
                  setDisableOtp(digitsOnly(value).slice(0, 6))
                }
                onComplete={handleDisable2FA}
                disabled={isDisablePending}
                pushPasswordManagerStrategy="none"
                name="otp"
                id="profile-security-disable-2fa-otp-input-enter-code"
              >
                <InputOTPGroup className="flex w-full flex-row-reverse">
                  <InputOTPSlot className="w-full" index={0} />
                  <InputOTPSlot className="w-full" index={1} />
                  <InputOTPSlot className="w-full" index={2} />
                  <InputOTPSlot className="w-full" index={3} />
                  <InputOTPSlot className="w-full" index={4} />
                  <InputOTPSlot className="w-full" index={5} />
                </InputOTPGroup>
              </InputOTP>
              {disableError && (
                <p className="text-sm text-destructive">{disableError}</p>
              )}
            </div>

            <Alert dir="rtl" variant="destructive">
              <CircleAlert className="h-4 w-4" />
              <AlertTitle>محدودیت برداشت تا 48 ساعت!</AlertTitle>
              <AlertDescription>
                به دلایل امنیتی با غیرفعال سازی ورود دو عاملی تا مدت 48 ساعت شما
                قادر به برداشت نخواهید بود.
              </AlertDescription>
            </Alert>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setDisableStep("ask");
                  setDisableOtp("");
                  setDisablePassword("");
                  setDisableError(null);
                }}
                disabled={isDisablePending}
                data-attr="profile-security-disable-2fa-btn-back-to-confirm"
                id="profile-security-disable-2fa-btn-back-to-confirm"
              >
                بازگشت
              </Button>
              <Button
                className="flex-1"
                onClick={handleDisable2FA}
                disabled={
                  !disablePassword ||
                  disableOtp.length !== 6 ||
                  isDisablePending
                }
                data-attr="profile-security-disable-2fa-btn-confirm-disable"
                id="profile-security-disable-2fa-btn-confirm-disable"
              >
                {isDisablePending ? (
                  <Spinner className="h-4 w-4" />
                ) : (
                  "غیرفعال‌سازی"
                )}
              </Button>
            </div>
          </div>
        )}
      </DrawerOrModal>
    </div>
  );
}
