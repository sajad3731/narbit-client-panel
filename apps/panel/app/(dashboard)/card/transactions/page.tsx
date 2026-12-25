"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import moment from "jalali-moment";
import {
  Button,
  Separator,
  Spinner,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@narbit/uikit";
import { ChevronRight } from "lucide-react";
import {
  useCards,
  useCardTransactions,
  type CardTransaction,
  type CardTransactionType,
} from "@narbit/data/card";
import { useProfileUser } from "@/components/profile";
import { DrawerOrModal } from "@/components/drawer-or-modal";
import {
  CARD_TX_TYPE_LABEL,
  CardTransactionsList,
} from "../_components/card-transactions-list";
import { CardMini } from "../_components/card-visual";
import { formatSignedUsd, formatUsdt } from "../_lib/format";

const FILTERS: Array<{ key: "ALL" | CardTransactionType; label: string }> = [
  { key: "ALL", label: "همه" },
  { key: "PURCHASE", label: "خرید" },
  { key: "TOPUP", label: "شارژ" },
  { key: "REFUND", label: "بازگشت" },
  { key: "FEE", label: "کارمزد" },
];

const PAGE_SIZE = 20;

const STATUS_LABEL: Record<CardTransaction["status"], string> = {
  COMPLETED: "موفق",
  PENDING: "در انتظار",
  DECLINED: "رد شده",
};

function TransactionDetail({ tx }: { tx: CardTransaction }) {
  const rows: Array<[string, string]> = [
    ["نوع", CARD_TX_TYPE_LABEL[tx.type]],
    ["وضعیت", STATUS_LABEL[tx.status]],
    ...(tx.merchant
      ? ([["پذیرنده", tx.merchant]] as Array<[string, string]>)
      : []),
    ...(tx.amountUsd !== "0"
      ? ([["مبلغ", `${formatSignedUsd(tx.amountUsd)} $`]] as Array<
          [string, string]
        >)
      : []),
    ...(tx.walletAmountUsdt
      ? ([
          ["کسر از کیف پول", `${formatUsdt(tx.walletAmountUsdt)} USDT`],
        ] as Array<[string, string]>)
      : []),
    ["زمان", moment(tx.createdAt).locale("fa").format("jYYYY/jMM/jDD - HH:mm")],
    ["شناسه", tx.uuid.slice(0, 13)],
  ];
  return (
    <dl className="flex flex-col pb-4">
      {rows.map(([label, value], i) => (
        <React.Fragment key={label}>
          <div className="flex items-center justify-between py-3 text-sm">
            <dt className="text-muted-foreground">{label}</dt>
            <dd
              dir={/[\d$]/.test(value) ? "ltr" : undefined}
              className="font-medium text-foreground"
            >
              {value}
            </dd>
          </div>
          {i < rows.length - 1 && <Separator />}
        </React.Fragment>
      ))}
    </dl>
  );
}

export default function CardTransactionsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { userUuid } = useProfileUser();
  const cardsQ = useCards(userUuid);
  const cards = cardsQ.data ?? [];
  // `?card=` from a card's home scopes the list; null = all cards.
  const [cardUuid, setCardUuid] = useState<string | null>(() =>
    searchParams.get("card")
  );
  const [filter, setFilter] = useState<"ALL" | CardTransactionType>("ALL");
  const [pages, setPages] = useState(1);
  const [selected, setSelected] = useState<CardTransaction | null>(null);

  // Grow one query's page size for "load more" — the mock is cheap and the real
  // endpoint is paginated the same way, so this swaps to useInfiniteQuery later.
  const txQ = useCardTransactions(userUuid, {
    cardUuid: cardUuid ?? undefined,
    type: filter === "ALL" ? undefined : filter,
    page: 1,
    pageSize: PAGE_SIZE * pages,
  });

  const items = txQ.data?.items;
  const emptyText = useMemo(
    () =>
      filter === "ALL"
        ? "هنوز تراکنشی ثبت نشده است."
        : `تراکنشی از نوع «${FILTERS.find((f) => f.key === filter)?.label}» پیدا نشد.`,
    [filter]
  );

  return (
    <div className="mx-auto w-full max-w-[720px] px-4 pt-4 pb-10 lg:mt-8">
      <Button
        variant="ghost"
        className="mb-3 gap-1 p-0! text-muted-foreground hover:bg-transparent"
        onClick={() =>
          router.push(cardUuid ? `/card?card=${cardUuid}` : "/card")
        }
      >
        <ChevronRight className="size-4" />
        کارت‌های من
      </Button>

      <div className="rounded-3xl bg-background lg:p-6">
        <h1 className="mb-4 text-xl font-bold text-foreground">
          تراکنش‌های کارت
        </h1>

        {cards.length > 1 && (
          <div
            className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:px-0"
            role="radiogroup"
            aria-label="فیلتر کارت"
          >
            {[null, ...cards].map((c) => {
              const active = (c?.uuid ?? null) === cardUuid;
              return (
                <button
                  key={c?.uuid ?? "all"}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setCardUuid(c?.uuid ?? null);
                    setPages(1);
                  }}
                  className={
                    "flex shrink-0 items-center gap-2 rounded-full border py-1 ps-1 pe-3 text-xs font-medium transition-colors " +
                    (active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border text-muted-foreground hover:bg-muted")
                  }
                >
                  {c ? (
                    <CardMini
                      network={c.network}
                      theme={c.theme}
                      className="w-9"
                    />
                  ) : (
                    <span className="ps-2" />
                  )}
                  <span dir={c ? "ltr" : undefined}>
                    {c ? `${c.productName} ${c.last4}` : "همه‌ی کارت‌ها"}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <Tabs
          value={filter}
          onValueChange={(v) => {
            setFilter(v as typeof filter);
            setPages(1);
          }}
          dir="rtl"
        >
          <TabsList className="mb-4 w-full overflow-x-auto">
            {FILTERS.map((f) => (
              <TabsTrigger key={f.key} value={f.key} className="flex-1">
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <CardTransactionsList
          items={items}
          isLoading={txQ.isLoading}
          emptyText={emptyText}
          onSelect={setSelected}
          skeletonRows={6}
        />

        {txQ.data?.hasMore && (
          <Button
            variant="secondary"
            className="mt-4 w-full"
            onClick={() => setPages((p) => p + 1)}
            disabled={txQ.isFetching}
          >
            {txQ.isFetching ? <Spinner className="size-4" /> : "نمایش بیشتر"}
          </Button>
        )}
      </div>

      <DrawerOrModal
        open={selected !== null}
        onOpenChange={(o) => !o && setSelected(null)}
        title="جزئیات تراکنش"
        dialogContentClassName="max-w-sm"
      >
        {selected && <TransactionDetail tx={selected} />}
      </DrawerOrModal>
    </div>
  );
}
