import { formatBankCardNumber } from "../../utils";

describe("formatBankCardNumber", () => {
  it("should format a continuous card number with space separator", () => {
    const cardNumber = "1234567812345678";
    const formatted = formatBankCardNumber(cardNumber);
    expect(formatted).toBe("1234 5678 1234 5678");
  });

  it("should format a continuous card number with dash separator", () => {
    const cardNumber = "1234567812345678";
    const formatted = formatBankCardNumber(cardNumber, "-");
    expect(formatted).toBe("1234-5678-1234-5678");
  });

  it("should handle card numbers with spaces correctly", () => {
    const cardNumber = "1234 5678 1234 5678";
    const formatted = formatBankCardNumber(cardNumber);
    expect(formatted).toBe("1234 5678 1234 5678");
  });

  it("should handle card numbers with dashes correctly", () => {
    const cardNumber = "1234-5678-1234-5678";
    const formatted = formatBankCardNumber(cardNumber);
    expect(formatted).toBe("1234 5678 1234 5678");
  });

  it("should return an empty string for an empty input", () => {
    const cardNumber = "";
    const formatted = formatBankCardNumber(cardNumber);
    expect(formatted).toBe("");
  });

  it("should handle input with non-digit characters", () => {
    const cardNumber = "abcd1234efgh5678ijkl9012mnop3456";
    const formatted = formatBankCardNumber(cardNumber);
    expect(formatted).toBe("1234 5678 9012 3456");
  });

  it("should handle a card number with less than 4 digits", () => {
    const cardNumber = "123";
    const formatted = formatBankCardNumber(cardNumber);
    expect(formatted).toBe("123");
  });
});
