import StatefulText from "@/app/_components/stateful-text";
import { type Dictionary } from "@narbit/i18n";
import { getMarketStats } from "@/lib/utils/get-market-stats";
import { pickMarketStatsItem } from "@/lib/utils/market-stats";
import { decimalize } from "@narbit/utils";

interface MarketDetailProps {
  dictionary: Dictionary;
  code: string;
}

const MarketDetail = async ({ code }: MarketDetailProps) => {
  const marketStats = await getMarketStats(code);

  const info = pickMarketStatsItem(marketStats, code);
  // USDT is read from its Toman market, so its 24h high/low are in Toman.
  // Every other coin comes from the USDT market.
  const isUsdt = code.toUpperCase() === "USDT";
  const highLowUnit = isUsdt ? "تومان" : "USDT";

  return (
    <section className="w-full bg-linear-to-b from-primary-foreground to-background py-10 md:bg-primary-foreground md:bg-none md:py-[78px]">
      <div className="mx-auto w-full max-w-[862px] rounded-3xl px-4 md:bg-background md:p-6">
        <h2 className="text-base font-bold text-foreground">اطلاعات بازار</h2>
        <div className="grid w-full grid-cols-2 gap-x-6">
          <div className="col-span-2 flex items-center justify-between border-b border-border py-4 md:col-span-1">
            <span className="text-xs font-medium text-muted-foreground">
              حجم 24 ساعته ({code})
            </span>
            <StatefulText className="text-sm font-medium text-foreground">
              {decimalize(info?.volume_24h_base).toDP(3).toFixed()}
            </StatefulText>
          </div>
          <div className="col-span-2 flex items-center justify-between border-b border-border py-4 md:col-span-1">
            <span className="text-xs font-medium text-muted-foreground">
              تغییرات 1 ماهه
            </span>
            <StatefulText
              className="text-sm font-medium"
              isColorful
              isPercentage
              showPlusIcon
            >
              {decimalize(info?.change_30d).toDP(2).toFixed()}
            </StatefulText>
          </div>
          <div className="col-span-2 flex items-center justify-between border-b border-border py-4 md:col-span-1">
            <span className="text-xs font-medium text-muted-foreground">
              {/* USDT's first row is already its USDT volume, so this row
                  shows the same volume valued in Toman instead. */}
              حجم 24 ساعته ({isUsdt ? "تومان" : "USDT"})
            </span>
            <StatefulText className="text-sm font-medium text-foreground">
              {isUsdt
                ? decimalize(info?.volume_24h_irt).toFixed(0)
                : decimalize(info?.volume_24h_usd).toDP(3).toFixed()}
            </StatefulText>
          </div>
          <div className="col-span-2 flex items-center justify-between border-b border-border py-4 md:col-span-1">
            <span className="text-xs font-medium text-muted-foreground">
              بالاترین قیمت 24 ساعت گذشته
            </span>
            <div className="flex flex-row-reverse items-center gap-x-1">
              <StatefulText className="text-sm font-medium text-foreground">
                {info?.high_24h
                  ? decimalize(info?.high_24h).toDP(2).toFixed(0)
                  : undefined}
              </StatefulText>
              <span className="text-sm font-medium text-foreground">
                {highLowUnit}
              </span>
            </div>
          </div>
          <div className="col-span-2 flex items-center justify-between border-b border-border py-4 md:col-span-1">
            <span className="text-xs font-medium text-muted-foreground">
              تغییرات امروز
            </span>
            <StatefulText
              className="text-sm font-medium"
              isColorful
              isPercentage
              showPlusIcon
            >
              {decimalize(info?.change_24h).toDP(2).toFixed()}
            </StatefulText>
          </div>
          <div className="col-span-2 flex items-center justify-between border-b border-border py-4 md:col-span-1">
            <span className="text-xs font-medium text-muted-foreground">
              پایین‌ترین قیمت 24 ساعت گذشته
            </span>
            <div className="flex flex-row-reverse items-center gap-x-1">
              <StatefulText className="text-sm font-medium text-foreground">
                {info?.low_24h
                  ? decimalize(info?.low_24h).toDP(2).toFixed(0)
                  : ""}
              </StatefulText>
              <span className="text-sm font-medium text-foreground">
                {highLowUnit}
              </span>
            </div>
          </div>
          <div className="col-span-2 flex items-center justify-between border-b border-border py-4 md:col-span-1 md:border-none md:pb-0">
            <span className="text-xs font-medium text-muted-foreground">
              تغییرات 1 هفته
            </span>
            <StatefulText
              className="text-sm font-medium"
              isColorful
              isPercentage
              showPlusIcon
            >
              {decimalize(info?.change_7d).toDP(2).toFixed()}
            </StatefulText>
          </div>
          <div className="col-span-2 flex items-center justify-between pt-4 md:col-span-1">
            <span className="text-xs font-medium text-muted-foreground">
              بالاترین قیمت تاریخ
            </span>
            <div className="flex flex-row-reverse items-center gap-x-1">
              <StatefulText className="text-sm font-medium text-foreground">
                {""}
              </StatefulText>
              <span className="text-sm font-medium text-foreground">USDT</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MarketDetail;
