/**
 * Card product catalogue served by the mock (`GET /api/v1/card/products`).
 * The landing page mirrors these ids and numbers — keep them in sync until
 * both read from the API.
 */
import type { CardProduct } from "./types";

const COMMON = {
  topUpFeePercent: "1",
  minTopUpUsd: "10",
  maxTopUpUsd: "10000",
  usdtUsdRate: "1",
} as const;

export const MOCK_CARD_PRODUCTS: readonly CardProduct[] = [
  {
    id: "visa-classic",
    network: "VISA",
    name: "Visa Classic",
    tierFa: "کلاسیک",
    bestForFa: "خریدهای روزمره‌ی آنلاین",
    highlightsFa: ["کمترین هزینه‌ی صدور", "پذیرش گسترده در فروشگاه‌ها"],
    theme: "classic",
    issueFeeUsdt: "3",
    ...COMMON,
    limits: {
      perTransactionUsd: "2000",
      dailyUsd: "5000",
      monthlyUsd: "20000",
    },
    binPreview: "4916 53",
  },
  {
    id: "visa-platinum",
    network: "VISA",
    name: "Visa Platinum",
    tierFa: "پلاتینیوم",
    bestForFa: "اشتراک‌ها و سرویس‌های دیجیتال",
    highlightsFa: ["سقف بالاتر از کلاسیک", "مناسب پرداخت‌های ماهانه"],
    theme: "platinum",
    issueFeeUsdt: "8",
    ...COMMON,
    limits: {
      perTransactionUsd: "5000",
      dailyUsd: "15000",
      monthlyUsd: "50000",
    },
    binPreview: "4852 91",
  },
  {
    id: "visa-business",
    network: "VISA",
    name: "Visa Business",
    tierFa: "بیزینس",
    bestForFa: "تبلیغات در Meta، Google و TikTok",
    highlightsFa: [
      "بالاترین سقف تراکنش",
      "نرخ تأیید بالا در پلتفرم‌های تبلیغاتی",
    ],
    theme: "business",
    issueFeeUsdt: "15",
    ...COMMON,
    limits: {
      perTransactionUsd: "10000",
      dailyUsd: "30000",
      monthlyUsd: "100000",
    },
    binPreview: "4719 38",
    recommended: true,
  },
  {
    id: "visa-corporate",
    network: "VISA",
    name: "Visa Corporate",
    tierFa: "کورپوریت",
    bestForFa: "پرداخت‌های تکراری، هاست و سرویس ابری",
    highlightsFa: ["مناسب کسر خودکار ماهانه", "سقف ماهانه‌ی بالا"],
    theme: "corporate",
    issueFeeUsdt: "10",
    ...COMMON,
    limits: {
      perTransactionUsd: "6000",
      dailyUsd: "20000",
      monthlyUsd: "60000",
    },
    binPreview: "4938 47",
  },
  {
    id: "mc-standard",
    network: "MASTERCARD",
    name: "Mastercard Standard",
    tierFa: "استاندارد",
    bestForFa: "پوشش جهانی و خریدهای بین‌المللی",
    highlightsFa: ["پذیرش جهانی مسترکارت", "هزینه‌ی صدور مناسب"],
    theme: "mc-standard",
    issueFeeUsdt: "5",
    ...COMMON,
    limits: {
      perTransactionUsd: "5000",
      dailyUsd: "15000",
      monthlyUsd: "50000",
    },
    binPreview: "5412 63",
  },
  {
    id: "mc-world",
    network: "MASTERCARD",
    name: "Mastercard World",
    tierFa: "ورلد",
    bestForFa: "پلتفرم‌های تبلیغاتی و پرداخت چندارزی",
    highlightsFa: ["سطح ممتاز مسترکارت", "بالاترین سقف تراکنش"],
    theme: "mc-world",
    issueFeeUsdt: "15",
    ...COMMON,
    limits: {
      perTransactionUsd: "10000",
      dailyUsd: "30000",
      monthlyUsd: "100000",
    },
    binPreview: "5531 84",
  },
];
