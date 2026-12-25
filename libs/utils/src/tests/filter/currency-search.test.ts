import {
  matchesCurrencySearch,
  normalizeSearchText,
} from "../../utils/filter/currency-search";

describe("normalizeSearchText", () => {
  it("trims and lowercases", () => {
    expect(normalizeSearchText("  TMN  ")).toBe("tmn");
  });

  it("unifies Arabic Yeh/Kaf to Persian forms", () => {
    // ي (U+064A Arabic Yeh) + ك (U+0643 Arabic Kaf)
    expect(normalizeSearchText("\u064A\u0643")).toBe("\u06CC\u06A9");
  });
});

describe("matchesCurrencySearch", () => {
  const tmn = {
    code: "TMN",
    persian_name: "تومان",
    english_name: "Iranian Toman",
  };

  const btc = {
    code: "BTC",
    persian_name: "بیت‌کوین",
    english_name: "Bitcoin",
  };

  it.each(["tmn", "TMN", "toman", "Toman", "تومان", "  تومان  "])(
    "matches TMN for alias %s",
    (query) => {
      expect(matchesCurrencySearch(tmn, query)).toBe(true);
      expect(matchesCurrencySearch(btc, query)).toBe(false);
    }
  );

  it("matches TMN via english substring", () => {
    expect(matchesCurrencySearch(tmn, "iranian")).toBe(true);
  });

  it("matches IRR code as toman fiat", () => {
    expect(
      matchesCurrencySearch(
        { code: "IRR", persian_name: "ریال", english_name: "Rial" },
        "تومان"
      )
    ).toBe(true);
  });

  it("matches other currencies by code/name", () => {
    expect(matchesCurrencySearch(btc, "btc")).toBe(true);
    expect(matchesCurrencySearch(btc, "bitcoin")).toBe(true);
    expect(matchesCurrencySearch(btc, "بیت")).toBe(true);
  });

  it("returns true for empty query", () => {
    expect(matchesCurrencySearch(btc, "   ")).toBe(true);
  });
});
