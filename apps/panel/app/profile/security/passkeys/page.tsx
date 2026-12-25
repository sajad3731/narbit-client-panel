"use client";

/**
 * Passkeys: first-run intro, list, add, remove.
 *
 * WEB-ONLY. Gated three ways: `PROFILE_PASSKEY` (FeatureGuard for HIDDEN /
 * DISABLED, and fail-closed when the key is absent), browser support with a
 * platform authenticator, and the server's `PASSKEY_DISABLED` kill switch on
 * begin/finish. Inside the app WebView `isPasskeySupported()` is false and the
 * native biometric page owns this job.
 *
 * An unsupported browser still lists the account's passkeys: removing one
 * does not need WebAuthn, and a lost phone is exactly when people come here.
 */

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Skeleton, cn } from "@narbit/uikit";
import { CloudOff, MonitorX, Plus } from "lucide-react";
import type { AuthCredentialOutputDTOV1 } from "@narbit/data";
import { toPersianDigits } from "@narbit/utils";
import { FeatureGuard } from "@/components/features";
import { EmptyState, useProfileUser } from "@/components/profile";
import {
  passkeyMessages as m,
  usePasskeyAvailability,
  usePasskeyStore,
  usePasskeys,
} from "@/lib/passkey";
import { PasskeyEnrollSheet } from "./_components/PasskeyEnrollSheet";
import { PasskeyIntro } from "./_components/PasskeyIntro";
import { PasskeyList, PasskeyListSkeleton } from "./_components/PasskeyList";
import { PasskeyNotice } from "./_components/PasskeyNotice";
import { PasskeyRevokeSheet } from "./_components/PasskeyRevokeSheet";

export default function PasskeysPage() {
  return (
    <FeatureGuard feature="PROFILE_PASSKEY">
      <PasskeysContent />
    </FeatureGuard>
  );
}

function PageHeader({ count }: { count?: number }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="flex items-center gap-2 text-xl font-bold tracking-[-0.6px] text-foreground">
        {m.pageTitle}
        {count !== undefined && count > 0 && (
          <Badge variant="secondary" className="font-medium">
            {toPersianDigits(m.count.replace("{count}", String(count)))}
          </Badge>
        )}
      </h1>
      <p className="text-xs leading-5 text-muted-foreground">{m.intro}</p>
    </div>
  );
}

function PasskeysContent() {
  const router = useRouter();
  const { userUuid } = useProfileUser();
  const availability = usePasskeyAvailability();
  const { list, items, enroll, revoke } = usePasskeys(userUuid);
  const thisDeviceCredentialUuid = usePasskeyStore((state) =>
    userUuid ? (state.hints[userUuid]?.credentialUuid ?? null) : null
  );
  const thisDeviceCanSignal = usePasskeyStore((state) => {
    const hint = userUuid ? state.hints[userUuid] : undefined;
    return Boolean(hint?.webauthnCredentialId && hint.rpId);
  });

  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] =
    useState<AuthCredentialOutputDTOV1 | null>(null);
  const [isDisabledByServer, setIsDisabledByServer] = useState(false);

  // Reached by URL while the toggle is not explicitly on: back to the menu,
  // which does not show the entry either.
  useEffect(() => {
    if (availability.isLoading) return;
    if (!availability.isFeatureVisible) router.replace("/profile/security");
  }, [availability.isFeatureVisible, availability.isLoading, router]);

  const openEnroll = useCallback(() => setIsEnrollOpen(true), []);
  const handleDisabled = useCallback(() => setIsDisabledByServer(true), []);

  const canEnroll =
    availability.isDeviceSupported && !isDisabledByServer && !!userUuid;

  const isIntro =
    !availability.isLoading &&
    availability.isFeatureVisible &&
    !list.isLoading &&
    !list.isError &&
    items.length === 0 &&
    canEnroll;

  let body: React.ReactNode;
  if (availability.isLoading || !availability.isFeatureVisible) {
    body = (
      <>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-full max-w-[320px]" />
        </div>
        <PasskeyListSkeleton />
      </>
    );
  } else if (list.isLoading) {
    body = (
      <>
        <PageHeader />
        <PasskeyListSkeleton />
      </>
    );
  } else if (list.isError) {
    body = (
      <>
        <PageHeader />
        <EmptyState
          icon={CloudOff}
          title={m.loadFailed}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void list.refetch()}
              data-attr="profile-security-passkey-list-btn-retry"
              id="profile-security-passkey-list-btn-retry"
            >
              {m.retry}
            </Button>
          }
        />
      </>
    );
  } else if (items.length === 0 && canEnroll) {
    body = <PasskeyIntro onCreate={openEnroll} />;
  } else {
    body = (
      <>
        <PageHeader count={items.length} />
        {isDisabledByServer && (
          <PasskeyNotice tone="warning">{m.enroll.disabled}</PasskeyNotice>
        )}
        {!availability.isDeviceSupported && (
          <EmptyState
            icon={MonitorX}
            title={m.unsupportedTitle}
            description={m.unsupportedDescription}
            className="py-10"
          />
        )}
        {items.length > 0 && (
          <PasskeyList
            items={items}
            thisDeviceCredentialUuid={thisDeviceCredentialUuid}
            onRemove={setRevokeTarget}
          />
        )}
        {canEnroll && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-12 w-full text-sm font-semibold"
            onClick={openEnroll}
            data-attr="profile-security-passkey-btn-open-enroll"
            id="profile-security-passkey-btn-open-enroll"
          >
            <Plus className="me-2 size-4" aria-hidden />
            {m.add}
          </Button>
        )}
      </>
    );
  }

  return (
    <div
      className={cn(
        "mx-auto flex w-[calc(100vw-32px)] flex-col gap-4 py-2 lg:px-4",
        // The intro lays its hero and benefits side by side on lg; the list
        // keeps the sessions width.
        isIntro ? "max-w-[686px]" : "max-w-[508px]"
      )}
      dir="rtl"
    >
      {body}

      {availability.isDeviceSupported && (
        <PasskeyEnrollSheet
          open={isEnrollOpen}
          onOpenChange={setIsEnrollOpen}
          enroll={enroll}
          onDisabled={handleDisabled}
        />
      )}

      <PasskeyRevokeSheet
        credential={revokeTarget}
        thisDeviceCredentialUuid={thisDeviceCredentialUuid}
        thisDeviceCanSignal={thisDeviceCanSignal}
        onClose={() => setRevokeTarget(null)}
        revoke={revoke}
      />
    </div>
  );
}
