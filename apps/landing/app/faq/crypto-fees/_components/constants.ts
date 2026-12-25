type Status = "ACTIVE" | "INACTIVE";

/**
 * Narbit's crypto network configs — one row per currency × network, in the
 * shape of the admin `network_currency_config` export.
 *
 * Static on purpose: the API only exposes these to signed-in users (see
 * lib/content/crypto-fees.ts). When they change, update this list and bump
 * CRYPTO_FEES_UPDATED_AT — it is shown on the page and drives `dateModified`
 * / the sitemap.
 *
 * A currency absent from this list is shown as not supported. Amounts are in
 * the coin itself, as decimal strings.
 */
export interface NetworkCurrencyConfig {
  currencyType: string;
  virtualMachineType: VirtualMachine;
  /** Token standard; NATIVE is the chain's own coin (BNB on BSC, TRX on Tron). */
  networkCurrencyType: "BEP20" | "ERC20" | "TRC20" | "NATIVE";
  minimumDeposit: string;
  minimumWithdraw: string;
  withdrawFee: string;
  requiredConfirmations: number;
  statusType: Status;
  depositStatusType: Status;
  withdrawStatusType: Status;
}

export type VirtualMachine = "BSC" | "ETHEREUM" | "TRON";

export const CRYPTO_FEES_UPDATED_AT = "2026-10-21T00:00:00.000Z";

export const networkConfigs: NetworkCurrencyConfig[] = [
  {
    currencyType: "USDT",
    virtualMachineType: "BSC",
    networkCurrencyType: "BEP20",
    minimumDeposit: "0.1",
    minimumWithdraw: "10",
    withdrawFee: "1",
    requiredConfirmations: 15,
    statusType: "ACTIVE",
    depositStatusType: "ACTIVE",
    withdrawStatusType: "INACTIVE",
  },
  {
    currencyType: "USDT",
    virtualMachineType: "ETHEREUM",
    networkCurrencyType: "ERC20",
    minimumDeposit: "10",
    minimumWithdraw: "20",
    withdrawFee: "4",
    requiredConfirmations: 12,
    statusType: "ACTIVE",
    depositStatusType: "ACTIVE",
    withdrawStatusType: "INACTIVE",
  },
  {
    currencyType: "TRX",
    virtualMachineType: "TRON",
    networkCurrencyType: "NATIVE",
    minimumDeposit: "1",
    minimumWithdraw: "20",
    withdrawFee: "1",
    requiredConfirmations: 19,
    statusType: "ACTIVE",
    depositStatusType: "ACTIVE",
    withdrawStatusType: "INACTIVE",
  },
  {
    currencyType: "USDT",
    virtualMachineType: "TRON",
    networkCurrencyType: "TRC20",
    minimumDeposit: "1",
    minimumWithdraw: "90",
    withdrawFee: "3.5",
    requiredConfirmations: 19,
    statusType: "ACTIVE",
    depositStatusType: "ACTIVE",
    withdrawStatusType: "ACTIVE",
  },
  {
    currencyType: "BNB",
    virtualMachineType: "BSC",
    networkCurrencyType: "NATIVE",
    minimumDeposit: "0.0001",
    minimumWithdraw: "0.02",
    withdrawFee: "0.001",
    requiredConfirmations: 15,
    statusType: "ACTIVE",
    depositStatusType: "ACTIVE",
    withdrawStatusType: "INACTIVE",
  },
];

export const CHAIN_LABELS: Record<
  VirtualMachine,
  { name: string; standard: string }
> = {
  TRON: { name: "ترون", standard: "TRC20" },
  BSC: { name: "بایننس اسمارت چین", standard: "BEP20" },
  ETHEREUM: { name: "اتریوم", standard: "ERC20" },
};

/** How many coins the table shows before "show all"; search ignores it. */
export const INITIAL_VISIBLE_COINS = 20;

interface LevelFeature {
  text: string;
  allowed: boolean;
}

/**
 * Deposit/withdraw access per verification level, in a fixed row order
 * (crypto deposit, toman deposit, crypto withdraw, toman withdraw) so the
 * cards scan side by side.
 */
export const verificationLevels: {
  id: string;
  title: string;
  features: LevelFeature[];
}[] = [
  {
    id: "basic",
    title: "سطح پایه",
    features: [
      { text: "واریز نامحدود رمزارز", allowed: true },
      { text: "عدم واریز تومان", allowed: false },
      { text: "عدم برداشت رمزارز", allowed: false },
      { text: "عدم برداشت تومان", allowed: false },
    ],
  },
  {
    id: "one",
    title: "سطح یک",
    features: [
      { text: "واریز نامحدود رمزارز", allowed: true },
      { text: "واریز نامحدود تومان", allowed: true },
      { text: "برداشت رمزارز تا ۱ میلیون تومان", allowed: true },
      { text: "برداشت تومان تا ۵۰ میلیون تومان", allowed: true },
    ],
  },
  {
    id: "two",
    title: "سطح دو",
    features: [
      { text: "واریز نامحدود رمزارز", allowed: true },
      { text: "واریز نامحدود تومان", allowed: true },
      { text: "برداشت رمزارز تا ۴۰۰ میلیون تومان", allowed: true },
      { text: "برداشت تومان تا ۴۰۰ میلیون تومان", allowed: true },
    ],
  },
  {
    id: "vip",
    title: "سطح ویژه",
    features: [
      { text: "واریز نامحدود رمزارز", allowed: true },
      { text: "واریز نامحدود تومان", allowed: true },
      { text: "برداشت نامحدود رمزارز", allowed: true },
      { text: "برداشت نامحدود تومان", allowed: true },
    ],
  },
];

export const faqData = [
  {
    question: "آیا ناربیت برای واریز رمزارز کارمزد دریافت می‌کند؟",
    answer:
      "خیر. ناربیت برای واریز رمزارز کارمزدی دریافت نمی‌کند و تنها کارمزد شبکه (Gas) را کیف پول یا صرافی مبدأ هنگام ارسال از شما کسر می‌کند.",
    id: "1",
  },
  {
    question: "کارمزد برداشت رمزارز در ناربیت چگونه محاسبه می‌شود؟",
    answer:
      "کارمزد برداشت برای هر رمزارز و هر شبکه مقداری ثابت است و از مبلغ برداشت کسر می‌شود. مقدار دقیق آن را در جدول همین صفحه و پیش از تأیید برداشت در پنل ناربیت می‌بینید.",
    id: "2",
  },
  {
    question: "چرا کارمزد برداشت در شبکه‌های مختلف متفاوت است؟",
    answer:
      "هر بلاکچین کارمزد تراکنش جداگانه‌ای دارد؛ برای مثال کارمزد شبکه اتریوم (ERC20) معمولاً از ترون (TRC20) یا بایننس اسمارت چین (BEP20) بیشتر است. به همین دلیل انتخاب شبکه مناسب می‌تواند هزینه برداشت را کاهش دهد.",
    id: "3",
  },
  {
    question: "حداکثر مبلغ واریز و برداشت رمزارز به چه چیزی بستگی دارد؟",
    answer:
      "سقف واریز و برداشت به سطح احراز هویت شما بستگی دارد و معادل تومانی آن محاسبه می‌شود. با ارتقای سطح احراز هویت، سقف‌ها افزایش پیدا می‌کنند و در سطح ویژه نامحدود می‌شوند.",
    id: "4",
  },
  {
    question: "تعداد تأییدیه شبکه یعنی چه؟",
    answer:
      "پس از ارسال رمزارز، تراکنش باید تعداد مشخصی بلاک در شبکه تأیید شود تا قطعی شود. بعد از رسیدن به این تعداد تأییدیه، موجودی در کیف پول ناربیت شما قابل استفاده است.",
    id: "5",
  },
];
