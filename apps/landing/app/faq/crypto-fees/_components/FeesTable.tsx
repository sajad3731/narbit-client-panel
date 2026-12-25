"use client";

import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  SearchBar,
  ToggleGroup,
  ToggleGroupItem,
  cn,
} from "@narbit/uikit";
import { ChevronDown, SearchX } from "lucide-react";
import { RemoteLogoImage } from "../../../_components/remote-logo-image";
import { INITIAL_VISIBLE_COINS } from "./constants";
import {
  type CryptoFeeRow,
  type NetworkFeeRow,
  formatCryptoAmount,
  isZeroAmount,
} from "./format";

interface FeesTableProps {
  rows: CryptoFeeRow[];
}

type Filter = "all" | "active";

/** Shown in every value cell of a coin neither data source knows. */
const EMPTY = "-";

const CoinCell = ({ row }: { row: CryptoFeeRow }) => (
  <div className="flex items-center gap-3">
    <RemoteLogoImage
      src={row.logoUrl}
      alt={`لوگوی ${row.persianName} (${row.code})`}
      fallbackText={row.code}
      size={32}
      className="h-8 w-8"
    />
    <div className="min-w-0">
      <p className="truncate text-sm font-bold text-foreground">
        {row.persianName}
      </p>
      <p className="text-xs font-medium text-muted-foreground">{row.code}</p>
    </div>
  </div>
);

const NetworkCell = ({ network }: { network?: NetworkFeeRow }) =>
  network ? (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-sm font-bold text-foreground">
        {network.standard}
      </span>
      <span className="text-xs font-medium text-muted-foreground">
        {network.chainName}
      </span>
    </div>
  ) : (
    <Empty />
  );

const RailStatus = ({ label, active }: { label: string; active: boolean }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap",
      active ? "text-foreground" : "text-muted-foreground"
    )}
  >
    <span
      aria-hidden
      className={cn(
        "h-1.5 w-1.5 rounded-full",
        active ? "bg-green-500" : "bg-muted-foreground/40"
      )}
    />
    {label} {active ? "فعال" : "غیرفعال"}
  </span>
);

const StatusCell = ({ network }: { network?: NetworkFeeRow }) => (
  <div className="flex flex-col gap-1">
    <RailStatus label="واریز" active={network?.depositActive ?? false} />
    <RailStatus label="برداشت" active={network?.withdrawActive ?? false} />
  </div>
);

const Empty = () => (
  <span className="text-sm font-medium text-muted-foreground">{EMPTY}</span>
);

const Amount = ({ value, code }: { value?: string; code: string }) =>
  value === undefined ? (
    <Empty />
  ) : (
    <span className="text-sm font-medium text-foreground">
      {formatCryptoAmount(value)}{" "}
      <span className="text-xs text-muted-foreground">{code}</span>
    </span>
  );

const WithdrawFee = ({ value, code }: { value?: string; code: string }) =>
  value !== undefined && isZeroAmount(value) ? (
    <Badge variant="success">رایگان</Badge>
  ) : (
    <Amount value={value} code={code} />
  );

const Confirmations = ({ network }: { network?: NetworkFeeRow }) =>
  network ? (
    <span className="text-sm font-medium text-foreground">
      {network.requiredConfirmations} بلاک
    </span>
  ) : (
    <Empty />
  );

const columns = [
  "رمزارز",
  "شبکه",
  "وضعیت",
  "حداقل واریز",
  "تأییدیه شبکه",
  "حداقل برداشت",
  "کارمزد برداشت",
];

/** A coin without config still renders one row, filled with dashes. */
const networksOf = (row: CryptoFeeRow): (NetworkFeeRow | undefined)[] =>
  row.networks.length > 0 ? row.networks : [undefined];

const FeesTable = ({ rows }: FeesTableProps) => {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [showAll, setShowAll] = useState(false);

  const activeCount = useMemo(
    () => rows.filter((row) => row.isActive).length,
    [rows]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (row) =>
        (filter === "all" || row.isActive) &&
        (!q ||
          row.code.toLowerCase().includes(q) ||
          row.englishName.toLowerCase().includes(q) ||
          row.persianName.includes(q))
    );
  }, [rows, query, filter]);

  // Searching or filtering already narrows the list, so only cap the full one.
  const isCapped =
    !showAll && !query.trim() && filter === "all"
      ? filtered.length > INITIAL_VISIBLE_COINS
      : false;
  const visible = isCapped
    ? filtered.slice(0, INITIAL_VISIBLE_COINS)
    : filtered;

  return (
    <section className="w-full bg-background px-4 pb-10 md:pb-16" id="fees">
      <div className="mx-auto w-full max-w-[1072px]">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            جدول کارمزد و حداقل واریز و برداشت رمزارزها
          </h2>
          <p className="mt-2 text-sm font-medium text-muted-foreground">
            مقادیر به واحد خود رمزارز است و کارمزد برداشت از مبلغ برداشت کسر
            می‌شود. {activeCount} رمزارز از {rows.length} رمزارز هم‌اکنون فعال
            است.
          </p>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-between">
          <ToggleGroup
            type="single"
            variant="outline"
            value={filter}
            onValueChange={(value) => value && setFilter(value as Filter)}
            className="flex-row-reverse justify-start"
            aria-label="فیلتر وضعیت رمزارز"
          >
            <ToggleGroupItem
              value="all"
              className="px-4 text-xs font-bold"
              data-attr="landing-crypto-fees-filter-toggle-show-all-coins"
              id="landing-crypto-fees-filter-toggle-show-all-coins"
            >
              همه
            </ToggleGroupItem>
            <ToggleGroupItem
              value="active"
              className="px-4 text-xs font-bold"
              data-attr="landing-crypto-fees-filter-toggle-show-active-coins"
              id="landing-crypto-fees-filter-toggle-show-active-coins"
            >
              فقط فعال‌ها
            </ToggleGroupItem>
          </ToggleGroup>
          <SearchBar
            containerClassName="w-full md:w-[320px]"
            placeholder="جستجوی رمزارز، مثلاً تتر یا USDT"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onClear={() => setQuery("")}
            clearAriaLabel="پاک کردن جستجو"
            id="landing-crypto-fees-search-input-filter-coins"
            aria-label="جستجوی رمزارز"
          />
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-6 w-6" />}
            text={
              query.trim()
                ? `رمزارزی با «${query}» پیدا نشد.`
                : "رمزارزی با این فیلتر پیدا نشد."
            }
          />
        ) : (
          <>
            {/* Desktop: one row per network, coin cell spans its networks */}
            <div className="mt-4 hidden overflow-hidden rounded-2xl border bg-card md:block">
              <table className="w-full text-start">
                <caption className="sr-only">
                  کارمزد برداشت، حداقل واریز و برداشت و تعداد تأییدیه هر شبکه
                  برای رمزارزهای ناربیت
                </caption>
                <thead className="bg-muted/60">
                  <tr>
                    {columns.map((col) => (
                      <th
                        key={col}
                        scope="col"
                        className="px-4 py-3 text-start text-xs font-bold text-muted-foreground"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                {visible.map((row) => {
                  const networks = networksOf(row);
                  return (
                    <tbody key={row.code} className="border-t">
                      {networks.map((network, index) => (
                        <tr
                          key={network?.id ?? "none"}
                          className={index > 0 ? "border-t border-dashed" : ""}
                        >
                          {index === 0 && (
                            <th
                              scope="rowgroup"
                              rowSpan={networks.length}
                              className="px-4 py-4 text-start align-top font-normal"
                            >
                              <CoinCell row={row} />
                            </th>
                          )}
                          <td className="px-4 py-4">
                            <NetworkCell network={network} />
                          </td>
                          <td className="px-4 py-4">
                            <StatusCell network={network} />
                          </td>
                          <td className="px-4 py-4">
                            <Amount
                              value={network?.minimumDeposit}
                              code={row.code}
                            />
                          </td>
                          <td className="px-4 py-4">
                            <Confirmations network={network} />
                          </td>
                          <td className="px-4 py-4">
                            <Amount
                              value={network?.minimumWithdraw}
                              code={row.code}
                            />
                          </td>
                          <td className="px-4 py-4">
                            <WithdrawFee
                              value={network?.withdrawFee}
                              code={row.code}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  );
                })}
              </table>
            </div>

            {/* Mobile: one card per coin */}
            <div className="mt-4 flex flex-col gap-3 md:hidden">
              {visible.map((row) => (
                <div key={row.code} className="rounded-2xl border bg-card p-4">
                  <CoinCell row={row} />
                  {row.networks.length === 0 ? (
                    <dl className="mt-3 rounded-xl bg-muted/60 p-3">
                      <dt className="sr-only">وضعیت</dt>
                      <MobileRails
                        depositActive={false}
                        withdrawActive={false}
                      />
                    </dl>
                  ) : (
                    <div className="mt-4 flex flex-col gap-3">
                      {row.networks.map((network) => (
                        <dl
                          key={network.id}
                          className="grid grid-cols-2 gap-x-3 gap-y-3 rounded-xl bg-muted/60 p-3"
                        >
                          <div className="col-span-2">
                            <dt className="sr-only">شبکه</dt>
                            <dd>
                              <NetworkCell network={network} />
                            </dd>
                            <dt className="sr-only">وضعیت</dt>
                            <MobileRails
                              depositActive={network.depositActive}
                              withdrawActive={network.withdrawActive}
                            />
                          </div>
                          <MobileField label="کارمزد برداشت">
                            <WithdrawFee
                              value={network.withdrawFee}
                              code={row.code}
                            />
                          </MobileField>
                          <MobileField label="حداقل برداشت">
                            <Amount
                              value={network.minimumWithdraw}
                              code={row.code}
                            />
                          </MobileField>
                          <MobileField label="حداقل واریز">
                            <Amount
                              value={network.minimumDeposit}
                              code={row.code}
                            />
                          </MobileField>
                          <MobileField label="تأییدیه شبکه">
                            <Confirmations network={network} />
                          </MobileField>
                        </dl>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {isCapped && (
              <div className="mt-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => setShowAll(true)}
                  data-attr="landing-crypto-fees-show-all-btn-expand-coin-list"
                  id="landing-crypto-fees-show-all-btn-expand-coin-list"
                >
                  نمایش همه رمزارزها ({filtered.length})
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default FeesTable;

/**
 * Own line under the network name, centered: side by side with the name the
 * two labels wrapped mid-phrase on narrow phones.
 */
const MobileRails = ({
  depositActive,
  withdrawActive,
}: {
  depositActive: boolean;
  withdrawActive: boolean;
}) => (
  // Content-width pill; equal 1fr sides keep the divider on the card's center.
  <dd className="mx-auto mt-2.5 grid w-fit grid-cols-[1fr_auto_1fr] items-center gap-x-3 rounded-full bg-background/70 px-3 py-1.5">
    <span className="flex justify-end">
      <RailStatus label="واریز" active={depositActive} />
    </span>
    <span aria-hidden className="h-3 w-px bg-border" />
    <span className="flex justify-start">
      <RailStatus label="برداشت" active={withdrawActive} />
    </span>
  </dd>
);

const MobileField = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div>
    <dt className="text-[11px] font-medium text-muted-foreground">{label}</dt>
    <dd className="mt-1">{children}</dd>
  </div>
);

const EmptyState = ({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) => (
  <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-14 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
      {icon}
    </div>
    <p className="max-w-[420px] text-sm leading-7 font-medium text-muted-foreground">
      {text}
    </p>
  </div>
);
