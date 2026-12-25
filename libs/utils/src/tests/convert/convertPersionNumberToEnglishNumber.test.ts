import {
  arabicNumbers,
  convertPersianNumberToEnglishNumber,
  digitsOnly,
  persianNumbers,
} from "../../utils";

describe("convertPersianNumberToEnglishNumber", () => {
  test("converts Persian numerals to English numerals correctly", () => {
    const persianNumber = "۱۲۳۴۵۶۷۸۹۰";
    const expectedResult = "1234567890";
    const result = convertPersianNumberToEnglishNumber(persianNumber);
    expect(result).toBe(expectedResult);
  });

  test("converts Arabic-Indic numerals to English numerals correctly", () => {
    const arabicNumber = "٠١٢٣٤٥٦٧٨٩";
    const expectedResult = "0123456789";
    const result = convertPersianNumberToEnglishNumber(arabicNumber);
    expect(result).toBe(expectedResult);
  });

  test("converts mixed Persian and Arabic-Indic numerals", () => {
    const mixed = "۱۲٣٤۵";
    expect(convertPersianNumberToEnglishNumber(mixed)).toBe("12345");
  });

  test("returns the same string if no Persian numerals are present", () => {
    const mixedNumber = "123abc";
    const expectedResult = "123abc";
    const result = convertPersianNumberToEnglishNumber(mixedNumber);
    expect(result).toBe(expectedResult);
  });

  test("handles empty strings correctly", () => {
    const emptyString = "";
    const expectedResult = "";
    const result = convertPersianNumberToEnglishNumber(emptyString);
    expect(result).toBe(expectedResult);
  });

  test("handles Persian numerals mixed with English text correctly", () => {
    const mixedString = "The price is ۵۰ dollars";
    const expectedResult = "The price is 50 dollars";
    const result = convertPersianNumberToEnglishNumber(mixedString);
    expect(result).toBe(expectedResult);
  });

  test("handles Persian numerals with leading and trailing spaces", () => {
    const spacedString = "  ۷۸۹  ";
    const expectedResult = "  789  ";
    const result = convertPersianNumberToEnglishNumber(spacedString);
    expect(result).toBe(expectedResult);
  });

  test("returns the same string for numbers without Persian numerals", () => {
    const numberOnly = "456789";
    const expectedResult = "456789";
    const result = convertPersianNumberToEnglishNumber(numberOnly);
    expect(result).toBe(expectedResult);
  });

  test("converts a single Persian numeral to English numeral", () => {
    persianNumbers.forEach((persianNumber, index) => {
      const persianSingle = persianNumber;
      const expectedResult = index.toString();
      const result = convertPersianNumberToEnglishNumber(persianSingle);
      expect(result).toBe(expectedResult);
    });
  });

  test("converts a single Arabic-Indic numeral to English numeral", () => {
    arabicNumbers.forEach((arabicNumber, index) => {
      expect(convertPersianNumberToEnglishNumber(arabicNumber)).toBe(
        index.toString()
      );
    });
  });
});

describe("digitsOnly", () => {
  test("converts Persian digits then strips non-digits", () => {
    expect(digitsOnly("۰۹۱۲-۳۴۵ ۶۷۸۹")).toBe("09123456789");
  });

  test("converts Arabic-Indic digits then strips non-digits", () => {
    expect(digitsOnly("٠٩١٢abc")).toBe("0912");
  });

  test("preserves English digits", () => {
    expect(digitsOnly("09-12 34")).toBe("091234");
  });
});
