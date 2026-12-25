"use client";

import { useContentGetPopularCurrencies } from "@narbit/data";
import { type Dictionary } from "@narbit/i18n";
import PopularCoinComponent, { type PopularCoin } from "./PopularCoinComponent";

interface CoinsListProps {
  dictionary: Dictionary;
  //   lang: string;
}

//todo
const PopularCoinSection = ({ dictionary }: CoinsListProps) => {
  const t = dictionary.marketsPopularCoinSection as {
    title: string;
  };

  const {
    data: popularCurrencies,
    isLoading,
    isError,
  } = useContentGetPopularCurrencies({
    limit: 13,
  });

  const popularCurrenciesFormated: PopularCoin[] =
    popularCurrencies?.data.currencies.map((item) => {
      return {
        code: item.currency.code,
        logo_url: item.currency.logo_url,
        persian_name: item.currency.persian_name,
      };
    }) ?? [];

  return (
    <section className="flex w-full flex-col items-center bg-background py-10 md:px-4">
      <h2 className="text-base font-bold text-foreground">{t?.title}</h2>
      <PopularCoinComponent
        list={popularCurrenciesFormated}
        isError={isError}
        isLoading={isLoading}
      />
    </section>
  );
};

export default PopularCoinSection;
