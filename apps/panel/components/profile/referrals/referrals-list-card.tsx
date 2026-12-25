"use client";

import React from "react";
import { Button, Skeleton, cn } from "@narbit/uikit";
import {
  ChevronLeft,
  ChevronRight,
  CircleUser,
  RefreshCcw,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { ReferralItemDTOV1 } from "@narbit/data";
import { EmptyState } from "../empty-state";

export type ReferralFilter = "all" | "not_verified";

interface ReferralsListCardProps {
  items: ReferralItemDTOV1[];
  total: number;
  page: number;
  pageSize: number;
  activeFilter: ReferralFilter;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  onFilterChange: (filter: ReferralFilter) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  className?: string;
}

const FILTERS: ReadonlyArray<{ key: ReferralFilter; label: string }> = [
  { key: "all", label: "همه" },
  { key: "not_verified", label: "احراز نشده" },
];

export function ReferralsListCard({
  items,
  total,
  page,
  pageSize,
  activeFilter,
  isLoading,
  isFetching,
  isError,
  onFilterChange,
  onPageChange,
  onRetry,
  className,
}: ReferralsListCardProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const headerTotalLabel =
    activeFilter === "all" ? `${total.toLocaleString("fa-IR")} نفر` : null;

  return (
    <section
      dir="rtl"
      className={cn(
        "flex flex-col gap-4 rounded-3xl border border-border p-4 lg:p-6",
        className
      )}
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm font-bold text-foreground">
          افراد دعوت شده{headerTotalLabel ? ` (${headerTotalLabel})` : ""}
        </p>
        <div className="flex items-start gap-2">
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.key;
            const showCount =
              filter.key === "not_verified" && activeFilter === "not_verified";
            return (
              <Button
                key={filter.key}
                type="button"
                size="sm"
                variant="outline"
                className={cn(
                  "h-8 min-w-[64px]",
                  isActive && "border-orange-600 text-orange-600"
                )}
                onClick={() => onFilterChange(filter.key)}
                data-attr="profile-referrals-filter-btn-filter-referrals"
                id={`profile-referrals-filter-btn-filter-referrals-${filter.key}`}
                data-ph-capture-attribute-filter={filter.key}
              >
                {filter.label}
                {showCount ? ` (${total.toLocaleString("fa-IR")})` : ""}
              </Button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col">
          {Array.from({ length: 4 }).map((_, index) => (
            <RowSkeleton key={index} withDivider={index < 3} />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          icon={Users}
          title="خطا در دریافت لیست دعوت‌شدگان"
          description="لطفا دوباره تلاش کنید."
          action={
            <Button
              size="sm"
              className="gap-1.5"
              onClick={onRetry}
              data-attr="profile-referrals-retry-btn-retry-referrals"
              id="profile-referrals-retry-btn-retry-referrals"
            >
              <RefreshCcw className="h-4 w-4" />
              تلاش مجدد
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Users}
          title="دعوتی ثبت نشده است"
          description="هنوز کاربری با کد معرف شما ثبت‌نام نکرده است."
        />
      ) : (
        <ul className="flex flex-col">
          {items.map((item, index) => (
            <li key={item.user_referral_uuid}>
              <ReferralRow
                maskedPhone={item.masked_phone}
                createdAt={formatReferralDate(item.referral_created_at)}
                isVerified={item.is_more_than_basic_kyc}
              />
              {index < items.length - 1 && (
                <div className="h-px w-full bg-border" />
              )}
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && !isError && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page <= 1 || isFetching}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="gap-1"
            data-attr="profile-referrals-pagination-btn-go-to-previous-page"
            id="profile-referrals-pagination-btn-go-to-previous-page"
          >
            <ChevronRight className="h-4 w-4 stroke-1" />
            قبلی
          </Button>
          <span className="text-xs text-muted-foreground">
            صفحه {page.toLocaleString("fa-IR")} از{" "}
            {totalPages.toLocaleString("fa-IR")}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page >= totalPages || isFetching}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            className="gap-1"
            data-attr="profile-referrals-pagination-btn-go-to-next-page"
            id="profile-referrals-pagination-btn-go-to-next-page"
          >
            بعدی
            <ChevronLeft className="h-4 w-4 stroke-1" />
          </Button>
        </div>
      )}

      {isFetching && !isLoading && (
        <p className="text-center text-xs text-muted-foreground">
          در حال بروزرسانی اطلاعات...
        </p>
      )}
    </section>
  );
}

interface ReferralRowProps {
  maskedPhone: string;
  createdAt: string;
  isVerified: boolean;
}

function ReferralRow({ maskedPhone, createdAt, isVerified }: ReferralRowProps) {
  const StatusIcon = isVerified ? ShieldCheck : ShieldAlert;
  const statusLabel = isVerified ? "احراز شده" : "احراز نشده";
  const statusColor = isVerified ? "text-green-600" : "text-muted-foreground";

  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="flex min-w-0 items-center gap-2">
        <CircleUser className="h-5 w-5 shrink-0 text-foreground" />
        <p className="truncate text-xs font-semibold text-foreground" dir="ltr">
          {maskedPhone}
        </p>
      </div>

      <p className="hidden shrink-0 text-center text-xs font-medium text-muted-foreground sm:block">
        {createdAt}
      </p>

      <div className={cn("flex shrink-0 items-center gap-1", statusColor)}>
        <StatusIcon className="h-4 w-4" />
        <span className="text-xs font-medium">{statusLabel}</span>
      </div>
    </div>
  );
}

function RowSkeleton({ withDivider }: { withDivider: boolean }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <Skeleton className="h-5 w-5 rounded-full" />
          <Skeleton className="h-3 w-24 rounded" />
        </div>
        <Skeleton className="hidden h-3 w-32 rounded sm:block" />
        <Skeleton className="h-3 w-20 rounded" />
      </div>
      {withDivider && <div className="h-px w-full bg-border" />}
    </div>
  );
}

function formatReferralDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "نامشخص";

  const formattedDate = new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  const formattedTime = new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  return `${formattedDate} - ${formattedTime}`;
}
