import { type ContentMarketStatsItemOutputDTOV1 } from "@narbit/data";
import { panelTradeCta } from "@/lib/utils/panel-links";
import Link from "next/link";
import React from "react";
import StatefulText from "../../_components/stateful-text";
import { decimalize } from "@narbit/utils";
import { Button } from "@narbit/uikit";
import { ChevronLeft } from "lucide-react";
import { type DictionaryMarketCoinList } from "./CoinsList";
import { RemoteLogoImage } from "../../_components/remote-logo-image";

interface Props {
  isMobile: boolean;
  list: ContentMarketStatsItemOutputDTOV1[];
  t: DictionaryMarketCoinList;
  tg: Record<string, string> | undefined;
}

const CoinListCoins = ({ isMobile, list, t, tg }: Props) => {
  return (
    <>
      {isMobile ? (
        <MobileList list={list} t={t} tg={tg} />
      ) : (
        <DesktopList list={list} t={t} tg={tg} />
      )}
    </>
  );
};

export default CoinListCoins;

const DesktopList = ({
  t,
  tg,
  list,
}: {
  t: DictionaryMarketCoinList;
  tg: Record<string, string> | undefined;
  list: ContentMarketStatsItemOutputDTOV1[];
}) => {
  return (
    <div className="mt-6 w-full">
      <div className="flex w-full items-center gap-x-2">
        <div className="flex-1 text-sm font-medium text-muted-foreground">
          {t.tableHeader.item1}
        </div>
        <div className="flex-1 text-center text-sm font-medium text-muted-foreground">
          {t.tableHeader.item2}
        </div>
        <div className="flex-1 text-center text-sm font-medium text-muted-foreground">
          {t.tableHeader.item3}
        </div>
        <div className={`w-[115.32px] shrink-0`}></div>
      </div>
      {list.length > 0 ? (
        <div className="w-full">
          {list.map((item) => (
            <div
              key={item.currency.code}
              className="flex w-full items-center gap-x-2 border-b border-border py-[18px] last:border-none"
            >
              <Link
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-x-2"
                href={`/markets/${item.currency.code.toLowerCase()}`}
                prefetch
                data-attr="landing-markets-coin-row-name-link-go-to-coin-page"
                id={`landing-markets-coin-row-name-link-go-to-coin-page-${item.currency.code.toLowerCase()}`}
                data-ph-capture-attribute-asset={item.currency.code}
              >
                <RemoteLogoImage
                  src={item.currency.logo_url}
                  alt={item.currency.code}
                  fallbackText={item.currency.code}
                  size={24}
                  className="h-6 w-6"
                />
                <span className="text-xs font-bold text-foreground">
                  {item.currency.persian_name}
                </span>
                <span className="translate-y-0.5 text-xs font-medium text-muted-foreground">
                  {item.currency.code}
                </span>
              </Link>
              <Link
                className="flex flex-1 cursor-pointer items-center justify-center gap-x-2"
                href={`/markets/${item.currency.code.toLowerCase()}`}
                prefetch
                data-attr="landing-markets-coin-row-usdt-price-link-go-to-coin-page"
                id={`landing-markets-coin-row-usdt-price-link-go-to-coin-page-${item.currency.code.toLowerCase()}`}
                data-ph-capture-attribute-asset={item.currency.code}
              >
                <StatefulText
                  className="translate-y-0.5 text-xs"
                  isPercentage
                  showPlusIcon
                  isColorful
                >
                  {decimalize(item.change_24h).toDP(2).toFixed()}
                </StatefulText>
                <StatefulText className="text-sm font-medium text-foreground">
                  {decimalize(item.price_in_usdt)
                    .toDP(decimalize(item.currency.precision).dp())
                    .toFixed()}
                </StatefulText>
                <span className="text-sm font-medium text-foreground">
                  {tg?.usdt}
                </span>
              </Link>
              <Link
                className="flex flex-1 cursor-pointer items-center justify-center gap-x-2"
                href={`/markets/${item.currency.code.toLowerCase()}`}
                prefetch
                data-attr="landing-markets-coin-row-toman-price-link-go-to-coin-page"
                id={`landing-markets-coin-row-toman-price-link-go-to-coin-page-${item.currency.code.toLowerCase()}`}
                data-ph-capture-attribute-asset={item.currency.code}
              >
                <StatefulText
                  className="translate-y-0.5 text-xs"
                  isPercentage
                  showPlusIcon
                  isColorful
                >
                  {decimalize(item.irr_change_24h).toDP(2).toFixed()}
                </StatefulText>
                <StatefulText className="text-sm font-medium text-foreground">
                  {decimalize(item.price_in_irr).greaterThan(10)
                    ? decimalize(item.price_in_irr)
                        .dividedBy(10)
                        .toDP(0)
                        .toFixed(0)
                    : decimalize(item.price_in_irr)
                        .dividedBy(10)
                        .toDP(decimalize(item.currency.precision).dp())
                        .toFixed()}
                </StatefulText>
                <span className="text-sm font-medium text-foreground">
                  {tg?.tmn}
                </span>
              </Link>
              <Link
                href={panelTradeCta({ base: item.currency.code })}
                className="shrink-0"
                data-attr="landing-markets-coin-row-trade-link-go-to-signin"
                id={`landing-markets-coin-row-trade-link-go-to-signin-${item.currency.code.toLowerCase()}`}
                data-ph-capture-attribute-asset={item.currency.code}
              >
                <Button variant={"outline"} size={"sm"} className="shrink-0">
                  {t?.tradeButton}
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex w-full items-center justify-center py-20">
          <p className="text-center text-base font-medium text-foreground">
            دیتایی برای نمایش وجود ندارد
          </p>
        </div>
      )}
    </div>
  );
};

const MobileList = ({
  t,
  tg,
  list,
}: {
  t: DictionaryMarketCoinList;
  tg: Record<string, string> | undefined;
  list: ContentMarketStatsItemOutputDTOV1[];
}) => {
  return (
    <div className="mt-4 w-full">
      <div className="flex w-full items-center gap-x-2">
        <span className="w-2/5 shrink-0 text-xs text-muted-foreground">
          {t?.tableHeaderMobile.item1}
        </span>
        <span
          className={`w-3/5 shrink-0 pl-4 text-end text-xs text-muted-foreground`}
        >
          {t?.tableHeaderMobile.item2}
        </span>
      </div>
      {list.length > 0 ? (
        <div className="w-full">
          {list.map((item) => (
            <Link
              key={item.currency.code}
              className="flex w-full items-center border-b border-border py-6 last:border-none"
              href={`/markets/${item.currency.code.toLowerCase()}`}
              data-attr="landing-markets-coin-mobile-row-link-go-to-coin-page"
              id={`landing-markets-coin-mobile-row-link-go-to-coin-page-${item.currency.code.toLowerCase()}`}
              data-ph-capture-attribute-asset={item.currency.code}
            >
              <div className="flex w-2/5 shrink-0 items-center gap-x-2">
                <RemoteLogoImage
                  src={item.currency.logo_url}
                  alt={item.currency.code}
                  fallbackText={item.currency.code}
                  size={24}
                  className="h-6 w-6"
                />
                <span className="text-xs font-bold text-foreground">
                  {item.currency.persian_name}
                </span>
                <span className="translate-y-0.5 text-xs font-medium text-muted-foreground">
                  {item.currency.code}
                </span>
              </div>
              <div className="flex w-3/5 shrink-0 items-center gap-x-1">
                <div className="flex w-full flex-col items-end">
                  <div className="flex items-center gap-x-1">
                    <StatefulText
                      className="translate-y-0.5 text-xs"
                      isPercentage
                      showPlusIcon
                      isColorful
                    >
                      {decimalize(item.change_24h).toDP(2).toFixed()}
                    </StatefulText>
                    <StatefulText className="text-sm font-medium text-foreground">
                      {decimalize(item.price_in_usdt)
                        .toDP(decimalize(item.currency.precision).dp())
                        .toFixed()}
                    </StatefulText>
                    <span className="text-sm font-medium text-foreground">
                      {tg?.usdt}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-x-1">
                    <StatefulText
                      className="translate-y-0.5 text-xs"
                      isPercentage
                      showPlusIcon
                      isColorful
                    >
                      {decimalize(item.irr_change_24h).toDP(2).toFixed()}
                    </StatefulText>
                    <StatefulText className="text-xs font-medium text-muted-foreground">
                      {decimalize(item.price_in_irr).greaterThan(10)
                        ? decimalize(item.price_in_irr)
                            .dividedBy(10)
                            .toDP(0)
                            .toFixed(0)
                        : decimalize(item.price_in_irr)
                            .dividedBy(10)
                            .toDP(decimalize(item.currency.precision).dp())
                            .toFixed()}
                    </StatefulText>
                    <span className="text-xs font-medium text-muted-foreground">
                      {tg?.tmn}
                    </span>
                  </div>
                </div>
                <ChevronLeft className="h-5 w-5 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex w-full items-center justify-center py-20">
          <p className="text-center text-base font-medium text-foreground">
            دیتایی برای نمایش وجود ندارد
          </p>
        </div>
      )}
    </div>
  );
};
