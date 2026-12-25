import { parseAmountInput, stripAmountGrouping } from "../../utils/amount";

describe("parseAmountInput", () => {
  it("should parse a plain number string", () => {
    expect(parseAmountInput("123")).toBe("123");
  });

  it("should strip ASCII grouping separators", () => {
    expect(parseAmountInput("1,234.5")).toBe("1234.5");
  });

  it("should convert Persian digits and decimal mark", () => {
    expect(parseAmountInput("۱۲۳٫۴۵")).toBe("123.45");
  });

  it("should strip Persian grouping separators", () => {
    expect(parseAmountInput("۱٬۲۳۴")).toBe("1234");
  });

  it('should return "0" for blank input', () => {
    expect(parseAmountInput("")).toBe("0");
    expect(parseAmountInput("   ")).toBe("0");
  });

  it('should return "0" for unparseable input', () => {
    expect(parseAmountInput("abc")).toBe("0");
  });

  it("should preserve high-precision decimals as a canonical string", () => {
    expect(parseAmountInput("0.000000123")).toBe("0.000000123");
  });
});

describe("stripAmountGrouping", () => {
  it("should remove ASCII commas and apostrophes", () => {
    expect(stripAmountGrouping("1,234'567")).toBe("1234567");
  });

  it("should remove the Persian thousands separator", () => {
    expect(stripAmountGrouping("۱٬۲۳۴")).toBe("۱۲۳۴");
  });

  it("should remove regular and special whitespace", () => {
    expect(stripAmountGrouping("1 234 567 8")).toBe("12345678");
  });
});
