import { describe, expect, it } from "vitest";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Bell,
  Check,
  Gift,
  Headset,
  IdCard,
  Info,
  Megaphone,
  Shield,
  TriangleAlert,
  Wallet,
  X,
} from "lucide-react";
import { getAnnouncementIcon } from "../announcement-icons";

describe("getAnnouncementIcon", () => {
  it.each([
    ["INFO", Info],
    ["CHECK", Check],
    ["WARNING", TriangleAlert],
    ["ERROR", X],
    ["GIFT", Gift],
    ["BELL", Bell],
    ["SHIELD", Shield],
    ["WALLET", Wallet],
    ["DEPOSIT", ArrowDownToLine],
    ["WITHDRAW", ArrowUpFromLine],
    ["KYC", IdCard],
    ["SUPPORT", Headset],
  ])("maps %s", (key, icon) => {
    expect(getAnnouncementIcon(key)).toBe(icon);
  });

  it("ignores case and surrounding space", () => {
    expect(getAnnouncementIcon(" kyc ")).toBe(IdCard);
  });

  it.each(["SOMETHING_NEW", "constructor", "__proto__"])(
    "falls back to the megaphone for %s",
    (key) => {
      expect(getAnnouncementIcon(key)).toBe(Megaphone);
    }
  );

  it.each([null, undefined, "", "  "])("has no icon for %j", (key) => {
    expect(getAnnouncementIcon(key)).toBeNull();
  });
});
