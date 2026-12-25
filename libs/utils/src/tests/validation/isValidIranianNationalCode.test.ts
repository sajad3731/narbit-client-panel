import { isValidIranianNationalCode } from "../../utils";

describe("isValidIranianNationalCode", () => {
  test("should return true for a valid Iranian national code", () => {
    expect(isValidIranianNationalCode("0020956770")).toBe(true);
  });

  test("should accept Persian digits for a valid Iranian national code", () => {
    expect(isValidIranianNationalCode("۰۰۲۰۹۵۶۷۷۰")).toBe(true);
  });

  test("should accept Arabic-Indic digits for a valid Iranian national code", () => {
    expect(isValidIranianNationalCode("٠٠٢٠٩٥٦٧٧٠")).toBe(true);
  });

  test("should return false for a invalid Iranian national code (too short)", () => {
    expect(isValidIranianNationalCode("0020956")).toBe(false);
  });

  test("should return false for a invalid Iranian national code (too long)", () => {
    expect(isValidIranianNationalCode("002095677110")).toBe(false);
  });

  test("should return false for a invalid Iranian national code (invalid character)", () => {
    expect(isValidIranianNationalCode("abcdefghij")).toBe(false);
  });

  test("should return false for an invalid Iranian national code", () => {
    expect(isValidIranianNationalCode("0020956771")).toBe(false);
  });
});
