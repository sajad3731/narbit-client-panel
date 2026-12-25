"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** "بازگشت" above every gift card page. */
export function BackLink({ href, id }: { href: string; id: string }) {
  return (
    <Link
      href={href}
      id={id}
      data-attr={id}
      className="group flex w-fit items-center gap-1 rounded-lg text-xs font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:gap-2 lg:text-sm"
    >
      <ChevronRight
        aria-hidden="true"
        className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
      بازگشت
    </Link>
  );
}
