"use client";

import { useState } from "react";
import { useSignedIn } from "@/lib/hooks/useSession";
import { panelTradeCta } from "@/lib/utils/panel-links";
import { type Dictionary } from "@narbit/i18n";
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@narbit/uikit";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useContentGetMarketsOverview,
  usePricesGetMarketStatsV2Normalized,
} from "@narbit/data";
import { decimalize, formatNumberWithCommas } from "@narbit/utils";
import Link from "next/link";
import { RemoteLogoImage } from "./remote-logo-image";
import StatefulText from "./stateful-text";
import {
  marketStatsParams,
  pickMarketStatsItem,
} from "@/lib/utils/market-stats";

interface CryptocurrenciesSectionProps {
  dictionary: Dictionary;
}

export function CryptocurrenciesSection({
  dictionary,
}: CryptocurrenciesSectionProps) {
  const signedIn = useSignedIn();
  const [sortBy, setSortBy] = useState("volume");
  const [currency, setCurrency] = useState("toman");
  const router = useRouter();

  const cryptocurrencies = dictionary.cryptocurrencies as {
    title: string;
    viewAll: string;
    tabs: {
      sortBy: {
        volume: string;
        profit: string;
        loss: string;
      };
      currency: {
        tether: string;
        toman: string;
      };
    };
    table: {
      columns: {
        crypto: string;
        price: string;
        change24h: string;
        action: string;
      };
      actionButton: string;
    };
    names: {
      bitcoin: string;
      ethereum: string;
      tether: string;
      binanceCoin: string;
    };
    currencies: {
      usdt: string;
      tether: string;
      irt: string;
      toman: string;
    };
  };

  // Helper functions for select display
  const getSortByLabel = (value: string) => {
    const sortByLabels = cryptocurrencies?.tabs?.sortBy;
    if (!sortByLabels) return "";
    return value === "volume"
      ? sortByLabels.volume
      : value === "profit"
        ? sortByLabels.profit
        : sortByLabels.loss;
  };

  const getCurrencyLabel = (value: string) => {
    const currencyLabels = cryptocurrencies?.tabs?.currency;
    if (!currencyLabels) return "";
    return value === "tether" ? currencyLabels.tether : currencyLabels.toman;
  };

  const { data: marketStats } = useContentGetMarketsOverview({
    page: 1,
    page_size: 4,
    sort_field:
      sortBy === "volume"
        ? "most_traded"
        : sortBy === "profit"
          ? "most_profitable"
          : "default",
  });

  return (
    <section className="w-full px-4 py-12 lg:py-16">
      <div className="mx-auto lg:max-w-[685px]">
        {/* Desktop: Title and View All Button */}
        <div className="mb-6 hidden items-center justify-between md:flex">
          <h2 className="text-xl font-bold text-foreground md:text-4xl">
            {cryptocurrencies?.title}
          </h2>
          <Link
            href={"/markets"}
            data-attr="landing-home-crypto-view-all-link-go-to-markets"
            id="landing-home-crypto-view-all-link-go-to-markets"
          >
            <Button size="lg" variant="outline">
              {cryptocurrencies?.viewAll}
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Mobile: Title */}
        <div className="mb-4 block md:hidden">
          <h2 className={`text-right text-xl font-bold text-foreground`}>
            {cryptocurrencies?.title}
          </h2>
        </div>

        <UsdtCard />

        {/* Desktop: Tabs */}
        <div className="mb-6 hidden md:block">
          <div className="flex justify-between gap-4">
            <Tabs
              value={sortBy}
              onValueChange={setSortBy}
              dir={"rtl"}
              aria-label={cryptocurrencies?.tabs?.sortBy?.volume || "Sort by"}
            >
              <TabsList
                aria-label={cryptocurrencies?.tabs?.sortBy?.volume || "Sort by"}
              >
                <TabsTrigger
                  value="volume"
                  aria-label={
                    cryptocurrencies?.tabs?.sortBy?.volume || "Volume"
                  }
                >
                  {cryptocurrencies?.tabs?.sortBy?.volume}
                </TabsTrigger>
                <TabsTrigger
                  value="profit"
                  aria-label={
                    cryptocurrencies?.tabs?.sortBy?.profit || "Profit"
                  }
                >
                  {cryptocurrencies?.tabs?.sortBy?.profit}
                </TabsTrigger>
                <TabsTrigger
                  value="loss"
                  aria-label={cryptocurrencies?.tabs?.sortBy?.loss || "Loss"}
                >
                  {cryptocurrencies?.tabs?.sortBy?.loss}
                </TabsTrigger>
              </TabsList>
              {/* TabsContent components to satisfy ARIA requirements */}
              <TabsContent
                value="volume"
                className="hidden"
                aria-hidden="true"
              />
              <TabsContent
                value="profit"
                className="hidden"
                aria-hidden="true"
              />
              <TabsContent value="loss" className="hidden" aria-hidden="true" />
            </Tabs>

            <Tabs value={currency} onValueChange={setCurrency} dir={"rtl"}>
              <TabsList
                aria-label={
                  cryptocurrencies?.tabs?.currency?.tether || "Currency"
                }
              >
                <TabsTrigger
                  value="tether"
                  aria-label={
                    cryptocurrencies?.tabs?.currency?.tether || "Tether"
                  }
                >
                  {cryptocurrencies?.tabs?.currency?.tether}
                </TabsTrigger>
                <TabsTrigger
                  value="toman"
                  aria-label={
                    cryptocurrencies?.tabs?.currency?.toman || "Toman"
                  }
                >
                  {cryptocurrencies?.tabs?.currency?.toman}
                </TabsTrigger>
              </TabsList>
              {/* TabsContent components to satisfy ARIA requirements */}
              <TabsContent
                value="tether"
                className="hidden"
                aria-hidden="true"
              />
              <TabsContent
                value="toman"
                className="hidden"
                aria-hidden="true"
              />
            </Tabs>
          </div>
        </div>

        {/* Mobile: Selects */}
        <div className="mb-4 flex justify-between gap-2 space-y-3 md:hidden">
          <div className="w-2/3">
            <Select dir={"rtl"} value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger
                aria-label={cryptocurrencies?.tabs?.sortBy?.volume || "Sort by"}
              >
                <SelectValue>{getSortByLabel(sortBy)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="volume">
                  {cryptocurrencies?.tabs?.sortBy?.volume}
                </SelectItem>
                <SelectItem value="profit">
                  {cryptocurrencies?.tabs?.sortBy?.profit}
                </SelectItem>
                <SelectItem value="loss">
                  {cryptocurrencies?.tabs?.sortBy?.loss}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-1/3">
            <Select dir={"rtl"} value={currency} onValueChange={setCurrency}>
              <SelectTrigger
                aria-label={
                  cryptocurrencies?.tabs?.currency?.tether || "Currency"
                }
              >
                <SelectValue>{getCurrencyLabel(currency)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tether">
                  {cryptocurrencies?.tabs?.currency?.tether}
                </SelectItem>
                <SelectItem value="toman">
                  {cryptocurrencies?.tabs?.currency?.toman}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl bg-primary-foreground p-4 md:mx-0 lg:p-6">
          <Table className="min-w-0">
            <TableHeader>
              <TableRow className="border-b-0! hover:bg-transparent">
                <TableHead className={"text-right"}>
                  {cryptocurrencies?.table?.columns?.crypto}
                </TableHead>
                <TableHead className={`p-1 text-right`}>
                  {cryptocurrencies?.table?.columns?.price}
                </TableHead>
                <TableHead colSpan={2} className={`p-1 text-right`}>
                  {cryptocurrencies?.table?.columns?.change24h}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {marketStats?.data.stats.items.map((crypto, index) => (
                <TableRow
                  key={index}
                  className="cursor-pointer [&>td]:py-[25px]"
                  onClick={() => {
                    router.push(`/markets/${crypto.currency.code}`);
                  }}
                  data-attr="landing-home-crypto-row-go-to-coin-page"
                  id={`landing-home-crypto-row-go-to-coin-page-${crypto.currency.code.toLowerCase()}`}
                  data-ph-capture-attribute-asset={crypto.currency.code}
                >
                  <TableCell className="font-medium">
                    <div className="flex gap-2 truncate">
                      <RemoteLogoImage
                        src={crypto.currency.logo_url}
                        alt={crypto.currency.code}
                        fallbackText={crypto.currency.code}
                        size={24}
                        className="h-6 w-6"
                      />
                      <span className="truncate">
                        {crypto.currency.persian_name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className={`p-1 text-right`}>
                    {currency === "tether"
                      ? formatNumberWithCommas(
                          decimalize(crypto.price_in_usdt)
                            .toDP(decimalize(crypto.currency.precision).dp())
                            .toFixed()
                        )
                      : decimalize(crypto.price_in_irr).greaterThan(10)
                        ? formatNumberWithCommas(
                            decimalize(crypto.price_in_irr)
                              .dividedBy(10)
                              .toDP(0)
                              .toFixed(0)
                          )
                        : formatNumberWithCommas(
                            decimalize(crypto.price_in_irr)
                              .dividedBy(10)
                              .toDP(decimalize(crypto.currency.precision).dp())
                              .toFixed()
                          )}{" "}
                    {currency === "tether"
                      ? cryptocurrencies?.currencies?.tether
                      : cryptocurrencies?.currencies?.toman}
                  </TableCell>
                  {currency === "tether" ? (
                    <TableCell
                      className={`p-1 text-right ${
                        decimalize(crypto.change_24h).greaterThan(0)
                          ? "text-green-700 dark:text-green-300"
                          : "text-red-700 dark:text-red-300"
                      }`}
                      style={{ direction: "ltr" }}
                    >
                      {decimalize(crypto.change_24h).greaterThan(0) && "+"}
                      {decimalize(crypto.change_24h).toDP(2).toFixed()}%
                    </TableCell>
                  ) : (
                    <TableCell
                      className={`p-1 text-right ${
                        decimalize(crypto.irr_change_24h).greaterThan(0)
                          ? "text-green-700 dark:text-green-300"
                          : "text-red-700 dark:text-red-300"
                      }`}
                      style={{ direction: "ltr" }}
                    >
                      {decimalize(crypto.irr_change_24h).greaterThan(0) && "+"}{" "}
                      {decimalize(crypto.irr_change_24h).toDP(2).toFixed()}%
                    </TableCell>
                  )}
                  <TableCell className="p-1 text-left max-[30rem]:hidden">
                    {/* Desktop: Button */}

                    <Link
                      href={panelTradeCta({
                        base: crypto.currency.code,
                        signedIn,
                      })}
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      data-attr="landing-home-crypto-row-trade-link-go-to-signin"
                      id={`landing-home-crypto-row-trade-link-go-to-signin-${crypto.currency.code.toLowerCase()}`}
                      data-ph-capture-attribute-asset={crypto.currency.code}
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        className="hidden w-[105px] bg-primary-foreground md:inline-flex"
                      >
                        {cryptocurrencies?.table?.actionButton}
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                    </Link>
                    {/* Mobile: Icon Button */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="md:hidden"
                      aria-label={
                        cryptocurrencies?.table?.actionButton || "Action"
                      }
                      data-attr="landing-home-crypto-row-mobile-trade-btn-go-to-coin-page"
                      id={`landing-home-crypto-row-mobile-trade-btn-go-to-coin-page-${crypto.currency.code.toLowerCase()}`}
                      data-ph-capture-attribute-asset={crypto.currency.code}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile: View All Button */}
        <div className="mt-6 block md:hidden">
          <Link
            href={"/markets"}
            className="w-full"
            data-attr="landing-home-crypto-mobile-view-all-link-go-to-markets"
            id="landing-home-crypto-mobile-view-all-link-go-to-markets"
          >
            <Button size="lg" variant="outline" className="w-full">
              {cryptocurrencies?.viewAll}
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

const UsdtCard = () => {
  const { data, isLoading, isError } = usePricesGetMarketStatsV2Normalized(
    marketStatsParams("USDT")
  );

  const info = pickMarketStatsItem(data?.data, "USDT");

  return (
    <>
      {isLoading || isError ? (
        <div
          className="relative my-4 flex w-full cursor-pointer! flex-col items-center overflow-hidden rounded-2xl lg:my-6"
          data-attr="landing-markets-coin-card-link-go-to-coin-page"
          id={`landing-markets-coin-card-link-go-to-coin-page-${info?.currency.code.toLowerCase()}`}
          data-ph-capture-attribute-asset={info?.currency.code}
        >
          {/* bg-color */}
          <div
            className="absolute -bottom-10 z-1 h-full w-full rounded-t-full blur-[70px]"
            style={{ backgroundColor: "#50AF95" }}
          ></div>
          {/* content */}
          <div className="relative z-2 flex w-full items-center justify-between p-4">
            <div className="flex items-center gap-x-2">
              <Skeleton className="h-6 w-6 rounded-full" />
              <div className="flex flex-col items-start">
                <Skeleton className="h-4 w-5 rounded-full" />
                <Skeleton className="mt-1.5 h-4 w-7 rounded-full" />
              </div>
            </div>
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        </div>
      ) : (
        <Link
          href={`/markets/${info?.currency.code.toLowerCase()}`}
          prefetch
          className="relative my-4 flex w-full cursor-pointer! flex-col items-center overflow-hidden rounded-2xl lg:my-6"
          data-attr="landing-markets-coin-card-link-go-to-coin-page"
          id={`landing-markets-coin-card-link-go-to-coin-page-${info?.currency.code.toLowerCase()}`}
          data-ph-capture-attribute-asset={info?.currency.code}
        >
          {/* bg-color */}
          <div
            className="absolute -bottom-10 z-1 h-full w-full rounded-t-full blur-[70px]"
            style={{ backgroundColor: "#50AF95" }}
          ></div>
          {/* content */}
          <div className="relative z-2 flex w-full items-center justify-between p-4">
            <div className="flex items-center gap-x-2">
              <RemoteLogoImage
                src={info?.currency.logo_url}
                alt={"usdt-logo"}
                fallbackText={info?.currency.code}
                size={24}
                className="h-6 w-6"
              />
              <div className="flex flex-col items-start">
                <span className="text-xs font-bold text-foreground">
                  {info?.currency.persian_name}
                </span>
                <span className="mt-1.5 translate-y-0.5! text-xs font-medium text-muted-foreground">
                  {info?.currency.code}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-x-2">
                <StatefulText
                  isColorful
                  isPercentage
                  showPlusIcon
                  className="text-xs"
                >
                  {decimalize(info?.change_24h).toDP(2).toFixed()}
                </StatefulText>
                <div className="flex items-center gap-x-1">
                  <StatefulText className="text-sm font-bold text-foreground">
                    {decimalize(info?.price_in_irt).toFixed(0)}
                  </StatefulText>
                  <span className="text-sm font-bold text-foreground">
                    تومان
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Link>
      )}
    </>
  );
};
