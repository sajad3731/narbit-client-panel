import { describe, expect, it } from "vitest";
import {
  createBankLookup,
  getBankFromCardNumber,
  getBankFromShebaNumber,
} from "../../utils/bank";

const lookup = createBankLookup([
  {
    code: "MELLI",
    englishName: "Bank Melli Iran",
    persianName: "بانک ملی ایران",
    logoUrl: "https://example.com/melli.png",
    cardPrefixes: ["603799", "170019"],
    shebaCodes: ["017", "170"],
  },
  {
    code: "MELLAT",
    englishName: "Bank Mellat",
    persianName: "بانک ملت",
    logoUrl: "https://example.com/mellat.png",
    cardPrefixes: ["610433"],
    shebaCodes: ["012"],
  },
]);

describe("getBankFromCardNumber", () => {
  it("returns bank info when card prefix matches", () => {
    expect(getBankFromCardNumber("6037991234567890", lookup)).toEqual({
      code: "MELLI",
      englishName: "Bank Melli Iran",
      persianName: "بانک ملی ایران",
      logoUrl: "https://example.com/melli.png",
    });
  });

  it("returns null when fewer than 6 digits are provided", () => {
    expect(getBankFromCardNumber("60379", lookup)).toBeNull();
  });

  it("returns null when prefix is unknown", () => {
    expect(getBankFromCardNumber("9999991234567890", lookup)).toBeNull();
  });
});

describe("getBankFromShebaNumber", () => {
  it("returns bank info from full sheba number with IR prefix", () => {
    expect(
      getBankFromShebaNumber("IR060120000000000000000000", lookup)
    ).toEqual({
      code: "MELLAT",
      englishName: "Bank Mellat",
      persianName: "بانک ملت",
      logoUrl: "https://example.com/mellat.png",
    });
  });

  it("returns bank info when sheba code is padded in config", () => {
    expect(
      getBankFromShebaNumber("IR060170000000000000000000", lookup)
    ).toEqual({
      code: "MELLI",
      englishName: "Bank Melli Iran",
      persianName: "بانک ملی ایران",
      logoUrl: "https://example.com/melli.png",
    });
  });

  it("returns null when fewer than 5 digits are available", () => {
    expect(getBankFromShebaNumber("IR06", lookup)).toBeNull();
  });
});
