import { formatPhoneNumber } from "./../../utils";

describe("formatPhoneNumber", () => {
  it("should format a phone number with dashes", () => {
    expect(formatPhoneNumber("0902-200-1398")).toBe("+989120001234");
  });

  it("should format a phone number without dashes", () => {
    expect(formatPhoneNumber("09120001234")).toBe("+989120001234");
  });

  it("should format a phone number without leading zero", () => {
    expect(formatPhoneNumber("9120001234")).toBe("+989120001234");
  });

  it("should format a phone number with country code and dashes", () => {
    expect(formatPhoneNumber("+98902-200-1398")).toBe("+989120001234");
  });

  it("should throw an error for a phone number with wrong country code", () => {
    expect(() => formatPhoneNumber("+099120001234")).toThrow(
      "Invalid phone number input"
    );
  });

  it("should format a phone number with spaces", () => {
    expect(formatPhoneNumber("0902 200 1398")).toBe("+989120001234");
  });

  it("should format a phone number with mixed characters", () => {
    expect(formatPhoneNumber("0902-200-13a98")).toBe("+989120001234");
  });

  it("should handle an already formatted phone number", () => {
    expect(formatPhoneNumber("+989120001234")).toBe("+989120001234");
  });

  it("should format a phone number with parentheses and spaces", () => {
    expect(formatPhoneNumber("(0902) 200 1398")).toBe("+989120001234");
  });

  it("should throw an error for a short phone number", () => {
    expect(() => formatPhoneNumber("902")).toThrow(
      "Invalid phone number input"
    );
  });

  it("should throw an error for an empty string", () => {
    expect(() => formatPhoneNumber("")).toThrow("Invalid phone number input");
  });

  it("should throw an error for a non-numeric string", () => {
    expect(() => formatPhoneNumber("abc")).toThrow(
      "Invalid phone number input"
    );
  });
});
