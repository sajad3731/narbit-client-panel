"use client";

/**
 * Remove a passkey from the account: the password is the confirmation, then
 * DELETE. Orchestration is `usePasskeys().revoke` (404 already counts as
 * success). For the passkey this browser created, revoke also signals the
 * authenticator to drop it (Chrome's Signal API); elsewhere the passkey
 * stays on the device and the sheet says so before they confirm.
 */

import React, { useCallback, useState } from "react";
import { Button, Spinner } from "@narbit/uikit";
import {
  Ban,
  CheckCircle,
  MonitorSmartphone,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import {
  getApiErrorMessage,
  type AuthCredentialOutputDTOV1,
} from "@narbit/data";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import {
  canSignalPasskeyRemoved,
  passkeyMessages as m,
  type PasskeyRevokeOutcome,
} from "@/lib/passkey";
import { PasskeyRow } from "./PasskeyList";
import { PasskeyNotice, type PasskeyNoticeTone } from "./PasskeyNotice";
import { PasskeyPasswordField } from "./PasskeyPasswordField";

interface PasskeyRevokeSheetProps {
  credential: AuthCredentialOutputDTOV1 | null;
  /** The credential this browser created (hint store), if any. */
  thisDeviceCredentialUuid: string | null;
  /** That hint carries the WebAuthn id needed to signal the authenticator. */
  thisDeviceCanSignal: boolean;
  onClose: () => void;
  revoke: (input: {
    authCredentialUuid: string;
    password: string;
  }) => Promise<PasskeyRevokeOutcome>;
}

export function PasskeyRevokeSheet({
  credential,
  thisDeviceCredentialUuid,
  thisDeviceCanSignal,
  onClose,
  revoke,
}: PasskeyRevokeSheetProps) {
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    tone: PasskeyNoticeTone;
    message: string;
  } | null>(null);
  const [isPending, setIsPending] = useState(false);

  const isThisDevice =
    credential !== null &&
    credential.auth_credential_uuid === thisDeviceCredentialUuid;
  // The sheet only renders with a credential, i.e. after mount, so reading
  // the browser capability here cannot disagree with the server markup.
  const removesFromDevice =
    isThisDevice && thisDeviceCanSignal && canSignalPasskeyRemoved();

  const close = useCallback(() => {
    if (isPending) return;
    setPassword("");
    setPasswordError(null);
    setNotice(null);
    onClose();
  }, [isPending, onClose]);

  const handleSubmit = useCallback(async () => {
    if (!credential || !password || isPending) return;
    setPasswordError(null);
    setNotice(null);
    setIsPending(true);

    const outcome = await revoke({
      authCredentialUuid: credential.auth_credential_uuid,
      password,
    });
    setIsPending(false);

    if (outcome.status === "ok") {
      toast.success(
        outcome.removedFromDevice
          ? m.revoke.successRemovedFromDevice
          : m.revoke.success,
        { icon: <CheckCircle className="size-4 text-green-600" /> }
      );
      setPassword("");
      onClose();
      return;
    }
    switch (outcome.reason) {
      case "invalid_password":
        setPasswordError(
          getApiErrorMessage(outcome.error, "fa", m.revoke.invalidPassword)
        );
        return;
      case "last_method":
        setNotice({
          tone: "warning",
          message: getApiErrorMessage(outcome.error, "fa", m.revoke.lastMethod),
        });
        return;
      case "unknown":
        setNotice({
          tone: "error",
          message: getApiErrorMessage(outcome.error, "fa", m.revoke.failed),
        });
        return;
    }
  }, [credential, isPending, onClose, password, revoke]);

  return (
    <DrawerOrModal
      open={credential !== null}
      onOpenChange={(open) => {
        if (!open) close();
      }}
      title={
        <span className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-destructive/10">
            <Trash2 className="size-4 text-destructive" aria-hidden />
          </span>
          {m.revoke.title}
        </span>
      }
      dismissible={!isPending}
      dialogContentClassName="max-w-[382px]"
    >
      <form
        className="flex flex-col gap-5"
        dir="rtl"
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit();
        }}
      >
        {credential && (
          <div className="rounded-2xl border border-border/60 bg-card">
            <PasskeyRow
              name={credential.device_name || m.unnamed}
              isThisDevice={isThisDevice}
              lastUsedAt={credential.last_used_at}
              createdAt={credential.created_at}
              className="pe-3"
              standalone
            />
          </div>
        )}

        <ul className="flex flex-col gap-2 text-xs leading-5">
          <li className="flex items-start gap-2 text-foreground">
            <Ban
              className="mt-0.5 size-4 shrink-0 text-destructive"
              aria-hidden
            />
            {m.revoke.consequence}
          </li>
          <li className="flex items-start gap-2 text-muted-foreground">
            {removesFromDevice ? (
              <MonitorSmartphone
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
            ) : (
              <TriangleAlert
                className="mt-0.5 size-4 shrink-0 text-amber-600"
                aria-hidden
              />
            )}
            <span>
              {removesFromDevice
                ? m.revoke.removesFromDevice
                : m.revoke.staysOnDevice}
              {!removesFromDevice && (
                // Latin-only lines, kept LTR so the path arrows read in order.
                <span
                  className="mt-0.5 block text-right text-[11px] leading-4"
                  dir="ltr"
                >
                  {m.revoke.howToRemove.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </span>
              )}
            </span>
          </li>
        </ul>

        <PasskeyPasswordField
          label={m.revoke.passwordLabel}
          value={password}
          onChange={setPassword}
          error={passwordError}
          disabled={isPending}
          idPrefix="revoke"
        />

        {notice && (
          <PasskeyNotice tone={notice.tone}>{notice.message}</PasskeyNotice>
        )}

        <div className="flex flex-col gap-2">
          <Button
            type="submit"
            size="lg"
            variant="destructive"
            className="h-12 w-full text-sm font-semibold"
            disabled={!password || isPending}
            data-attr="profile-security-passkey-revoke-btn-confirm"
            id="profile-security-passkey-revoke-btn-confirm"
          >
            {isPending ? <Spinner className="h-4 w-4" /> : m.revoke.confirm}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="h-12 w-full text-sm font-medium"
            onClick={close}
            disabled={isPending}
            data-attr="profile-security-passkey-revoke-btn-cancel"
            id="profile-security-passkey-revoke-btn-cancel"
          >
            {m.revoke.cancel}
          </Button>
        </div>
      </form>
    </DrawerOrModal>
  );
}
