// Answers the mock server gives verbatim, before falling back to generated data.
import { DEMO_TOKEN, DEMO_USER_UUID } from "./config";
import { banks, currencies, PRICE_IRR, rejectionTypes } from "./configs";

type Row = Record<string, any>;

const tokens = {
  requires_2fa: false,
  access_token: DEMO_TOKEN,
  refresh_token: DEMO_TOKEN,
  user_uuid: DEMO_USER_UUID,
};

let user: Row = {
  user_uuid: DEMO_USER_UUID,
  phone_number: "+989120000000",
  user_type: "USER",
  status_type: "ACTIVE",
  kyc_level_type: "TWO",
  first_name: "کاربر",
  last_name: "نمونه",
  national_code: "0012345678",
  gender_type: "MALE",
  kyc_info: null,
  date_of_birth: "1995-03-21",
  email: "demo.user@example.com",
  email_verification_status_type: "VERIFIED",
  two_factor_status: "INACTIVE",
  legal_identity_uuid: null,
};

// The demo user's wallet: amounts per currency, valued at the mock prices.
const HOLDINGS: Record<string, number> = {
  IRR: 850_000_000, USDT: 1250.5, BTC: 0.0425, ETH: 1.38, SOL: 12.5, TRX: 3200, DOGE: 1500,
};

const fmt = (n: number, dp = 8) => String(Number(n.toFixed(dp)));

const accounts = () => {
  const usdt = PRICE_IRR.USDT ?? 1;
  const rows = Object.entries(HOLDINGS).map(([code, amount], i) => {
    const irr = amount * (PRICE_IRR[code] ?? 1);
    return {
      account_uuid: `00000000-0000-4000-8000-0000000a${String(i).padStart(4, "0")}`,
      currency: currencies[code],
      account_type: "TRADE",
      available: fmt(amount),
      blocked: "0",
      value_in_irr: fmt(irr, 0),
      value_in_usdt: fmt(irr / usdt, 2),
      change_24h_percent: code === "IRR" ? "0" : ((i * 1.7) % 6 - 2).toFixed(2),
      is_trade_enabled: true,
      is_deposit_enabled: true,
      is_withdraw_enabled: true,
    };
  });
  const total = rows.reduce((sum, r) => sum + Number(r.value_in_irr), 0);
  return { rows, total, usdt };
};

const WELCOME = {
  announcement_uuid: "00000000-0000-4000-8000-0000000000a1",
  announcement_type: "ALERT",
  variant_type: "INFO",
  title: "نسخه نمایشی",
  description_markdown:
    "همه داده‌ها ساختگی هستند و به هیچ سروری وصل نیست. تغییرات تا تازه‌سازی صفحه باقی می‌مانند.",
  icon_key: null,
  image_url: null,
  is_dismissible: true,
  priority: 1,
  display_frequency_type: "ONCE",
  content_version: 1,
  route_scope_type: "ALL",
  routes: [],
  default_anchor_key: null,
  default_placement_type: "PREPEND",
  actions: [],
  daily_start_time: null,
  daily_end_time: null,
  expires_at: null,
};

const FEATURES = Object.fromEntries(
  ("DEPOSIT DEPOSIT_FIAT DEPOSIT_FIAT_CARD DEPOSIT_FIAT_ACCOUNT DEPOSIT_CRYPTO WITHDRAWAL WITHDRAWAL_FIAT " +
    "WITHDRAWAL_CRYPTO TRADE TRADE_SIMPLE TRADE_LIMIT VERIFICATION VERIFICATION_ONE VERIFICATION_TWO PROFILE " +
    "PROFILE_EMAIL PROFILE_REFERRAL PROFILE_NOTIFICATION PROFILE_BANK PROFILE_BANK_IBAN PROFILE_BANK_CARD SUPPORT " +
    "SUPPORT_CALL SUPPORT_CHAT SUPPORT_EMAIL WALLET WALLET_PNL CURRENCY_PRICE PROFILE_GIFT DEPOSIT_FIAT_LARGE_AMOUNTS " +
    "VIRTUAL_CARD VIRTUAL_CARD_ISSUE VIRTUAL_CARD_TOPUP GIFT_CARD GIFT_CARD_BUY PROFILE_PASSKEY")
    .split(" ")
    .map((key, i) => [
      key,
      { feature_uuid: `00000000-0000-4000-8000-0000000f${String(i).padStart(4, "0")}`, name: key, display_type: "VISIBLE", badge_label: null, badge_variant: null },
    ])
);

const SITE: Record<string, string> = {
  phonenumber: "<p>۰۲۱-۰۰۰۰۰۰۰۰</p>",
  email: "<p>support@example.com</p>",
};

const STARTUP = {
  force_update_version: "0.0.0",
  force_update_message: "",
  optional_update_version: "0.0.0",
  optional_update_message: "",
  update_link: "",
  update_status: "LATEST_UPDATE",
  website_url: "",
  web_version: "demo",
  web_update_status: "LATEST_UPDATE",
  direct_download_path: "",
  direct_download_url: "",
};

export function fixed(method: string, path: string, _query: Row, body: Row): unknown {
  const base = `/api/v1/users/${DEMO_USER_UUID}`;
  if (method === "GET" && (path === "/api/v1/features" || path === `${base}/features`)) return FEATURES;
  if (method === "GET" && path === "/api/v1/configs/startup") return STARTUP;
  if (method === "GET" && path === "/api/v1/auth/login/security-alert") {
    return {
      message: "نسخه نمایشی: با هر شماره موبایل و رمز عبوری وارد شوید. همه داده‌ها ساختگی است.",
      domain: "narbit-panel-demo.sajad-mahdian.workers.dev",
    };
  }
  const site = path.match(/^\/api\/v1\/content\/site\/([^/]+)$/);
  if (method === "GET" && site && SITE[site[1]]) {
    return { site_content_uuid: `00000000-0000-4000-8000-0000000c0000`, content_key: site[1], body_html: SITE[site[1]] };
  }
  if (method === "GET" && path === `${base}/announcements`) return { items: [WELCOME] };
  if (method === "GET" && path === "/api/v1/ui-elements") return { items: [], total: 0 };
  if (method === "GET" && path === `${base}/ledger/accounts`) {
    const { rows } = accounts();
    return { accounts: rows, total: rows.length };
  }
  if (method === "GET" && path === `${base}/ledger/allocation`) {
    const { rows, total, usdt } = accounts();
    return {
      accounts: rows.map((r) => ({ ...r, allocation_percent: ((Number(r.value_in_irr) / total) * 100).toFixed(2) })),
      total_value_irr: fmt(total, 0),
      total_value_usdt: fmt(total / usdt, 2),
    };
  }
  if (method === "GET" && path === `${base}/ledger/stats`) {
    const { total, usdt } = accounts();
    return {
      total_value_irr: fmt(total, 0),
      total_value_usdt: fmt(total / usdt, 2),
      change_24h_percent: "1.84",
      change_24h_amount_irr: fmt(total * 0.0184, 0),
      change_24h_percent_usdt: "1.12",
      change_24h_amount_usdt: fmt((total * 0.0112) / usdt, 2),
    };
  }
  if (method === "GET" && path === `${base}/ledger/history`) {
    const { total, usdt } = accounts();
    const days = Number(_query.days) || 30;
    return {
      days,
      data_points: Array.from({ length: days }, (_, i) => {
        const v = total * (0.86 + 0.14 * (i / days) + 0.03 * Math.sin(i / 2.5));
        return {
          snapshot_date: new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10),
          total_value_irr: fmt(v, 0),
          total_value_usdt: fmt(v / usdt, 2),
        };
      }),
    };
  }
  const balance = path.match(new RegExp(`^${base}/ledger/balance/([^/]+)/([^/]+)$`));
  if (method === "GET" && balance) {
    const code = decodeURIComponent(balance[1]).toUpperCase();
    return {
      account_uuid: `00000000-0000-4000-8000-0000000b0000`,
      user_uuid: DEMO_USER_UUID,
      currency: currencies[code] ?? currencies.USDT,
      account_type: balance[2],
      available: fmt(HOLDINGS[code] ?? 0),
      blocked: "0",
      version: 1,
    };
  }

  if (method === "POST" && path === "/api/v1/auth/send-totp") {
    if (body.phone_number) user = { ...user, phone_number: body.phone_number };
    return { expires_in: "120", phone_number: body.phone_number ?? user.phone_number, nonce_code: "demo" };
  }
  if (
    method === "POST" &&
    /^\/api\/v1\/auth\/(login|register|login\/verify-2fa|credentials\/login\/finish)$/.test(path)
  ) {
    return tokens;
  }
  if (method === "GET" && path === `/api/v1/users/${DEMO_USER_UUID}`) return user;
  if (method === "GET" && path.endsWith("/restrictions/status")) {
    return { is_restricted: false, reason_type: null, expires_at: null, remaining_seconds: 0 };
  }
  if (method === "GET" && path === "/api/v1/network/vpn-status") {
    return { is_vpn: false, is_proxy: false, is_hosting: false, ip: "203.0.113.10" };
  }
  if (method === "GET" && path === "/api/v1/configs/currencies") return currencies;
  if (method === "GET" && path === "/api/v1/configs/bank-accounts") return banks;
  if (method === "GET" && /kyc-rejection/.test(path)) return rejectionTypes;
  return undefined;
}

const CATEGORIES = [
  ["layer-1", "لایه یک", "Layer 1"],
  ["stablecoins", "استیبل‌کوین‌ها", "Stablecoins"],
  ["defi", "دیفای", "DeFi"],
  ["meme", "میم‌کوین‌ها", "Meme coins"],
  ["ai", "هوش مصنوعی", "AI"],
];

const BRANDS = [
  ["apple", "Apple", "اپل"], ["google-play", "Google Play", "گوگل پلی"], ["steam", "Steam", "استیم"],
  ["playstation", "PlayStation", "پلی‌استیشن"], ["xbox", "Xbox", "ایکس‌باکس"], ["amazon", "Amazon", "آمازون"],
  ["netflix", "Netflix", "نتفلیکس"], ["spotify", "Spotify", "اسپاتیفای"],
];
const COUNTRIES = [["US", "ایالات متحده"], ["AE", "امارات"], ["TR", "ترکیه"], ["GB", "بریتانیا"]];

/** Gives gift-card brands and countries real-looking names, wherever they appear. */
const touch = (node: any, depth = 0): void => {
  if (!node || typeof node !== "object" || depth > 6) return;
  if (Array.isArray(node)) {
    node.forEach((n) => touch(n, depth + 1));
    return;
  }
  if (typeof node.gift_card_brand_uuid === "string") {
    const [slug, en, fa] = BRANDS[Math.abs(hash(node.gift_card_brand_uuid)) % BRANDS.length];
    if ("brand_name" in node) node.brand_name = en;
    if ("brand_name_fa" in node) node.brand_name_fa = fa;
    if ("brand_slug" in node) node.brand_slug = slug;
    if ("name" in node && !("brand_name" in node)) node.name = en;
    if ("name_fa" in node) node.name_fa = fa;
    if ("slug" in node) node.slug = slug;
  }
  if (typeof node.country_code === "string") {
    const [code, fa] = COUNTRIES[Math.abs(hash(String(node.gift_card_brand_uuid ?? node.country_code))) % COUNTRIES.length];
    node.country_code = code;
    if ("country_name_fa" in node) node.country_name_fa = fa;
    if ("country_name" in node) node.country_name = code;
  }
  Object.values(node).forEach((v) => touch(v, depth + 1));
};

/** Touches up generated answers where generic values would read oddly. */
export function decorate(method: string, path: string, value: any): any {
  if (method !== "GET" || !value || typeof value !== "object") return value;
  if (path.includes("/gift-cards/")) touch(value);
  const rows: Row[] = Array.isArray(value) ? value : Array.isArray(value.items) ? value.items : [];
  rows.forEach((row) => {
    if (row && "coin_category_uuid" in row && "name_fa" in row) {
      const [slug, fa, en] = CATEGORIES[Math.abs(hash(row.coin_category_uuid)) % CATEGORIES.length];
      Object.assign(row, { slug, name_fa: fa, name_en: en, seo_title: fa });
    }
  });
  if (path === "/api/v1/content/categories" && Array.isArray(value.items)) {
    value.items = [...new Map(value.items.map((r: Row) => [r.slug, r])).values()];
    if ("total" in value) value.total = value.items.length;
  }
  if (path.startsWith("/api/v1/content/categories/") && value.coin_category_uuid) {
    const slug = path.split("/")[5];
    const found = CATEGORIES.find(([s]) => s === slug);
    if (found) Object.assign(value, { slug, name_fa: found[1], name_en: found[2], seo_title: found[1] });
  }
  if (path === "/api/v1/content/sitemap") {
    value.coins = ["BTC", "ETH", "USDT", "SOL", "TRX", "BNB", "DOGE"];
    value.categories = CATEGORIES.map(([slug]) => ({ slug }));
  }
  return value;
}

const hash = (text: string) => [...String(text)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
