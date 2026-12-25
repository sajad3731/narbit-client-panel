"use client";

import {
  buttonVariants,
  cn,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@narbit/uikit";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import React from "react";

/** Windowed page numbers: 1 … current-1, current, current+1 … last. */
function pageWindow(
  currentPage: number,
  totalPages: number
): (number | "ellipsis")[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  if (currentPage > 3) pages.push("ellipsis");
  for (
    let i = Math.max(2, currentPage - 1);
    i <= Math.min(totalPages - 1, currentPage + 1);
    i++
  ) {
    pages.push(i);
  }
  if (currentPage < totalPages - 2) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
}

function PageLink({
  href,
  disabled,
  isActive,
  label,
  children,
}: {
  href: string;
  disabled?: boolean;
  isActive?: boolean;
  label?: string;
  children: React.ReactNode;
}) {
  const className = cn(
    buttonVariants({ variant: isActive ? "outline" : "ghost", size: "icon" }),
    disabled && "pointer-events-none opacity-50"
  );
  if (disabled) {
    return (
      <span className={className} aria-disabled="true" aria-label={label}>
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      replace
      scroll={false}
      prefetch={false}
      aria-current={isActive ? "page" : undefined}
      aria-label={label}
      className={className}
    >
      {children}
    </Link>
  );
}

/**
 * Pagination for the referral lists. Pages are real links so they can be
 * shared, middle-clicked and keyboard-navigated; `hrefForPage` comes from the
 * screen's own query-string helper.
 *
 * RTL: "previous" points right and "next" points left.
 */
export function ReferralPagination({
  page,
  totalPages,
  hrefForPage,
  className,
}: {
  page: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  return (
    <Pagination className={cn("py-4", className)}>
      <PaginationContent>
        <PaginationItem>
          <PageLink
            href={hrefForPage(page - 1)}
            disabled={page <= 1}
            label="صفحه قبل"
          >
            <ChevronRight className="h-4 w-4" />
          </PageLink>
        </PaginationItem>

        {pageWindow(page, totalPages).map((entry, index) =>
          entry === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={entry}>
              <PageLink
                href={hrefForPage(entry)}
                isActive={entry === page}
                label={`صفحه ${entry}`}
              >
                {entry.toLocaleString("fa-IR")}
              </PageLink>
            </PaginationItem>
          )
        )}

        <PaginationItem>
          <PageLink
            href={hrefForPage(page + 1)}
            disabled={page >= totalPages}
            label="صفحه بعد"
          >
            <ChevronLeft className="h-4 w-4" />
          </PageLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
