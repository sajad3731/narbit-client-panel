"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { Button } from "@narbit/uikit";
import { useBackStack } from "@/lib/back-stack";
import { HISTORY_PATH } from "@/app/(dashboard)/history/_lib/search-params";

type Props = Omit<ComponentProps<typeof Button>, "asChild" | "onClick"> & {
  /** History list to fall back to, or a fixed exit such as `/wallet`. */
  backLink: string;
};

/**
 * "Back" on a transaction detail. From history it follows the back stack, so
 * it is a button, not a link: the destination is the previous page, not
 * `backLink`. From a result page (`/wallet`) it is a plain link, since stepping
 * back would land on the finished deposit/withdraw form.
 */
export function HistoryBackButton({ backLink, children, ...props }: Props) {
  const { goBack } = useBackStack();

  if (backLink.startsWith(HISTORY_PATH)) {
    return (
      <Button type="button" {...props} onClick={() => void goBack(backLink)}>
        {children}
      </Button>
    );
  }

  return (
    <Button asChild {...props}>
      <Link href={backLink}>{children}</Link>
    </Button>
  );
}
