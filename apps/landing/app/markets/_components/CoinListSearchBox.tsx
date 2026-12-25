"use client";

import { useDebounce } from "@/lib/hooks/useDebounce";
import { type Dictionary } from "@narbit/i18n";
import { SearchBar } from "@narbit/uikit";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

interface CoinListSearchBoxProps {
  dictionary: Dictionary;
}

const SEARCH_PARAM_KEY = "q";

const CoinListSearchBox = ({ dictionary }: CoinListSearchBoxProps) => {
  const tc = dictionary.common as Record<string, string> | undefined;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchValue, setSearchValue] = useState(
    () => searchParams.get(SEARCH_PARAM_KEY) ?? ""
  );
  const debouncedQuery = useDebounce(searchValue, 500);

  useEffect(() => {
    const current = new URLSearchParams(searchParams.toString());

    if (debouncedQuery) {
      current.set(SEARCH_PARAM_KEY, debouncedQuery);
    } else {
      current.delete(SEARCH_PARAM_KEY);
    }

    // reset pagination whenever the search query changes
    current.delete("page");

    const query = current.toString();
    router.push(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- push URL only when the debounced query changes
  }, [debouncedQuery]);

  return (
    <SearchBar
      containerClassName="w-[200px] md:w-[380px]"
      value={searchValue}
      onChange={(event) => setSearchValue(event.target.value)}
      placeholder={tc?.search}
      className="w-full bg-transparent"
      clearAriaLabel="Clear search"
      id="landing-markets-search-input-search-assets"
      data-attr="landing-markets-search-input-search-assets"
    />
  );
};

export default CoinListSearchBox;
