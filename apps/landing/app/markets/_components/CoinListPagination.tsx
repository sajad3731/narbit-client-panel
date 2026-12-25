"use client";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from "@narbit/uikit";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React from "react";

interface Props {
  totalPages: number;
  currentPage: number;
}

const getVisiblePages = (totalPages: number, currentPage: number) => {
  const pages: (number | "ellipsis")[] = [];
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  pages.push(1);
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
};

const CoinListPagination = ({ currentPage, totalPages }: Props) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateParams = (params: Record<string, string>) => {
    const current = new URLSearchParams(searchParams.toString());

    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        current.set(key, value);
      } else {
        current.delete(key);
      }
    });

    if ("page" in params && params.page === "1") {
      current.delete("page");
    }

    const query = current.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const handlePageChange = (page: number) => {
    updateParams({ page: String(page) });
  };

  return (
    <Pagination>
      <PaginationContent>
        {/* Prev */}
        <PaginationItem>
          <PaginationLink
            onClick={() => {
              handlePageChange(currentPage - 1);
            }}
            aria-disabled={currentPage === 1}
            data-attr="landing-markets-pagination-link-go-to-previous-page"
            id="landing-markets-pagination-link-go-to-previous-page"
            className={
              currentPage === 1
                ? "pointer-events-none cursor-pointer opacity-50"
                : "cursor-pointer"
            }
          >
            <ChevronRight className="h-5 w-5" />
          </PaginationLink>
        </PaginationItem>

        {/* Page numbers */}
        {getVisiblePages(totalPages, currentPage).map((page, idx) =>
          page === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${idx}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={page}>
              <PaginationLink
                onClick={() => {
                  handlePageChange(page);
                }}
                isActive={page === currentPage}
                className="cursor-pointer"
                data-attr="landing-markets-pagination-link-go-to-page"
                id={`landing-markets-pagination-link-go-to-page-${page}`}
                data-ph-capture-attribute-page={String(page)}
              >
                {page}
              </PaginationLink>
            </PaginationItem>
          )
        )}

        {/* Next */}
        <PaginationItem>
          <PaginationLink
            onClick={() => {
              handlePageChange(currentPage + 1);
            }}
            aria-disabled={currentPage === totalPages}
            data-attr="landing-markets-pagination-link-go-to-next-page"
            id="landing-markets-pagination-link-go-to-next-page"
            className={
              currentPage === totalPages
                ? "pointer-events-none cursor-pointer opacity-50"
                : "cursor-pointer"
            }
          >
            <ChevronLeft className="h-5 w-5" />
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default CoinListPagination;
