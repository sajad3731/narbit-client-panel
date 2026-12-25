import { type Dictionary } from "@narbit/i18n";
import PopularCoinComponent, {
  type PopularCoin,
} from "../../_components/PopularCoinComponent";
import { getCoinPage } from "@/lib/content/coin";

interface SimilarCoinsProps {
  dictionary: Dictionary;
  code: string;
}

/**
 * The only internal linking between coin pages.
 *
 * Was client-side, so a crawler landing on /markets/btc saw no route onward to
 * any other coin page except the five hardcoded footer links. The list already
 * ships inside the cached coin bundle, so this needs no extra request.
 */
const SimilarCoins = async ({ dictionary, code }: SimilarCoinsProps) => {
  const t = dictionary.marketsSimilarCoins as {
    title: string;
  };

  const coin = await getCoinPage(code);

  const popularCurrenciesFormated: PopularCoin[] = (
    coin?.similar_coins ?? []
  ).map((item) => ({
    code: item?.currency_type_meta?.code ?? "",
    logo_url: item?.currency_type_meta?.logo_url ?? "",
    persian_name: item?.currency_type_meta?.persian_name ?? "",
  }));

  if (popularCurrenciesFormated.length === 0) return null;

  return (
    <section className="flex w-full flex-col items-center bg-background py-10 md:px-4">
      <h2 className="text-base font-bold text-foreground">{t?.title}</h2>
      <PopularCoinComponent list={popularCurrenciesFormated} />
    </section>
  );
};

export default SimilarCoins;
