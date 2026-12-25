"use client";

import React, { Fragment, useMemo } from "react";
import {
  Badge,
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
  Skeleton,
  cn,
} from "@narbit/uikit";
import { Trash2 } from "lucide-react";
import type { AuthCredentialOutputDTOV1 } from "@narbit/data";
import { formatDate } from "@narbit/utils";
import { PasskeyDeviceIcon, passkeyMessages as m } from "@/lib/passkey";

interface PasskeyListProps {
  items: ReadonlyArray<AuthCredentialOutputDTOV1>;
  /** Credential this browser enrolled, from the hint store. */
  thisDeviceCredentialUuid: string | null;
  onRemove: (credential: AuthCredentialOutputDTOV1) => void;
}

const DATE_ONLY: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
};

/** Date without the time: the list only needs the day. */
export function formatPasskeyDate(value: string): string {
  return formatDate(value, DATE_ONLY);
}

function lastUsedTime(item: AuthCredentialOutputDTOV1): number {
  return item.last_used_at ? Date.parse(item.last_used_at) : 0;
}

/** Same frame as the sessions list, so the page does not jump on load. */
export function PasskeyListSkeleton() {
  return (
    <div className="space-y-2 rounded-2xl border border-border/60 bg-card p-3">
      {Array.from({ length: 2 }).map((_, i) => (
        <Skeleton key={i} className="h-[60px] w-full rounded-xl" />
      ))}
    </div>
  );
}

/**
 * One passkey, as a row: the device icon tile (orange when it is the one this
 * browser created), the name, and when it was last used / added. Also the
 * preview on the enroll success step, so the two match.
 */
export function PasskeyRow({
  name,
  isThisDevice,
  lastUsedAt,
  createdAt,
  children,
  className,
  standalone = false,
}: {
  name: string;
  isThisDevice: boolean;
  lastUsedAt: string | null;
  createdAt: string;
  /** Trailing actions. */
  children?: React.ReactNode;
  className?: string;
  /** Outside an `ItemGroup` (sheet previews): no list-item role. */
  standalone?: boolean;
}) {
  return (
    <Item
      role={standalone ? undefined : "listitem"}
      size="sm"
      className={cn("flex-nowrap gap-3 rounded-none py-3 ps-3 pe-1", className)}
    >
      <ItemMedia
        className={cn(
          "size-10 shrink-0 items-center justify-center self-center rounded-xl",
          isThisDevice
            ? "bg-orange-500/10 text-orange-600"
            : "bg-muted text-muted-foreground"
        )}
      >
        <PasskeyDeviceIcon deviceName={name} className="size-5" />
      </ItemMedia>
      <ItemContent className="min-w-0 gap-0.5">
        <ItemTitle className="w-full min-w-0 font-bold">
          <span className="truncate">
            <bdi>{name}</bdi>
          </span>
          {isThisDevice && (
            <Badge variant="success" className="shrink-0 font-medium">
              {m.thisDevice}
            </Badge>
          )}
        </ItemTitle>
        <ItemDescription className="text-xs">
          {m.lastUsedAt}{" "}
          {lastUsedAt ? formatPasskeyDate(lastUsedAt) : m.neverUsed}
        </ItemDescription>
        <ItemDescription className="text-xs">
          {m.createdAt} {formatPasskeyDate(createdAt)}
        </ItemDescription>
      </ItemContent>
      {children && <ItemActions>{children}</ItemActions>}
    </Item>
  );
}

export function PasskeyList({
  items,
  thisDeviceCredentialUuid,
  onRemove,
}: PasskeyListProps) {
  // This device first, then most recently used.
  const sorted = useMemo(
    () =>
      [...items].sort((a, b) => {
        const aThis = a.auth_credential_uuid === thisDeviceCredentialUuid;
        const bThis = b.auth_credential_uuid === thisDeviceCredentialUuid;
        if (aThis !== bThis) return aThis ? -1 : 1;
        return lastUsedTime(b) - lastUsedTime(a);
      }),
    [items, thisDeviceCredentialUuid]
  );

  return (
    <ItemGroup className="rounded-2xl border border-border/60 bg-card">
      {sorted.map((item, index) => {
        const name = item.device_name || m.unnamed;
        return (
          <Fragment key={item.auth_credential_uuid}>
            {index > 0 && <ItemSeparator className="bg-border/60" />}
            <PasskeyRow
              name={name}
              isThisDevice={
                item.auth_credential_uuid === thisDeviceCredentialUuid
              }
              lastUsedAt={item.last_used_at}
              createdAt={item.created_at}
              className="motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                onClick={() => onRemove(item)}
                aria-label={`${m.remove} ${name}`}
                data-attr="profile-security-passkey-list-btn-open-revoke"
                id={`profile-security-passkey-list-btn-open-revoke-${item.auth_credential_uuid}`}
              >
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </PasskeyRow>
          </Fragment>
        );
      })}
    </ItemGroup>
  );
}
