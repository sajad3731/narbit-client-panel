import { describe, expect, it } from "vitest";
import { sumBlockedValue } from "../blocked-value";

const account = (
  available: string,
  blocked: string,
  value_in_irt: string,
  value_in_usdt: string
) => ({
  available,
  blocked,
  value_in_irt: value_in_irt as never,
  value_in_usdt,
});

describe("sumBlockedValue", () => {
  it("takes the blocked share of each account's value", () => {
    // 25% of the BTC balance and all of the ETH balance are blocked.
    const accounts = [
      account("0.75", "0.25", "4000000000", "40000"),
      account("0", "2", "600000000", "6000"),
    ];
    expect(sumBlockedValue(accounts, "TMN")).toBe("1600000000");
    expect(sumBlockedValue(accounts, "USDT")).toBe("16000");
  });

  it("matches the live toman row, where value is the balance itself", () => {
    const tmn = account("8766770376", "90123668", "8856894044", "31094.12");
    expect(sumBlockedValue([tmn], "TMN")).toBe("90123668");
  });

  it("skips accounts with nothing blocked or no balance", () => {
    const accounts = [
      account("5", "0", "500", "5"),
      account("0", "0", "0", "0"),
      account("1", "1", "200", "2"),
    ];
    expect(sumBlockedValue(accounts, "TMN")).toBe("100");
  });

  it("stays exact past float precision", () => {
    const dust = account(
      "0.999999999999999999",
      "0.000000000000000001",
      "3000",
      "1"
    );
    expect(sumBlockedValue([dust], "TMN")).toBe("0.000000000000003");
  });

  it("is zero for no accounts", () => {
    expect(sumBlockedValue([], "USDT")).toBe("0");
  });
});
