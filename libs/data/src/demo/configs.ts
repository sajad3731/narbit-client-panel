// Hand-written lookup configs: pages read names, precision and logos from these,
// so random values would not do.

const svg = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" ${body}</svg>`)}`;

export const logo = (text: string, color: string) =>
  svg(
    `viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="${color}"/><text x="32" y="40" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#fff">${text.slice(0, 3)}</text>`
  );

export const placeholderImage = svg(
  'viewBox="0 0 640 360"><rect width="640" height="360" fill="#dfe3e8"/><text x="320" y="190" font-family="sans-serif" font-size="32" text-anchor="middle" fill="#637381">Demo image</text>'
);

// code, english, persian, precision, color
const CURRENCY_ROWS = [
  ['IRR', 'Iranian Rial', 'ریال', '1', '#00a76f'],
  ['USDT', 'Tether', 'تتر', '0.01', '#26a17b'],
  ['BTC', 'Bitcoin', 'بیت‌کوین', '0.00000001', '#f7931a'],
  ['ETH', 'Ethereum', 'اتریوم', '0.000001', '#627eea'],
  ['TRX', 'Tron', 'ترون', '0.000001', '#eb0029'],
  ['BNB', 'BNB', 'بی‌ان‌بی', '0.000001', '#f3ba2f'],
  ['SOL', 'Solana', 'سولانا', '0.000001', '#9945ff'],
  ['DOGE', 'Dogecoin', 'دوج‌کوین', '0.0001', '#c2a633'],
  ['USDC', 'USD Coin', 'یواس‌دی کوین', '0.01', '#2775ca'],
];

export const CURRENCY_CODES = CURRENCY_ROWS.map(([code]) => code);

export const currencies = Object.fromEntries(
  CURRENCY_ROWS.map(([code, english_name, persian_name, precision, color]) => [
    code,
    {
      code,
      english_name,
      persian_name,
      precision,
      can_be_quote_currency: code === 'IRR' || code === 'USDT',
      color_palette: color,
      logo_url: logo(code, color),
    },
  ])
);

const BANK_ROWS = [
  ['MELLAT', 'Mellat', 'بانک ملت', '610433', '012', '#d11f2f'],
  ['MELLI', 'Melli', 'بانک ملی', '603799', '017', '#1c4f9c'],
  ['SADERAT', 'Saderat', 'بانک صادرات', '603769', '019', '#233a7d'],
  ['SAMAN', 'Saman', 'بانک سامان', '621986', '056', '#0089cf'],
  ['PASARGAD', 'Pasargad', 'بانک پاسارگاد', '502229', '057', '#c99700'],
  ['TEJARAT', 'Tejarat', 'بانک تجارت', '627353', '018', '#1f6fb2'],
];

export const banks = Object.fromEntries(
  BANK_ROWS.map(([code, english_name, persian_name, prefix, sheba, color]) => [
    code,
    {
      code,
      english_name,
      persian_name,
      card_prefix: [prefix],
      sheba_code: [sheba],
      logo_url: logo(code, color),
    },
  ])
);

const rejection = (rows: [string, string, string][]) =>
  Object.fromEntries(
    rows.map(([code, english_label, persian_label]) => [
      code,
      {
        code,
        english_label,
        persian_label,
        english_description: english_label,
        persian_description: persian_label,
      },
    ])
  );

export const rejectionTypes = rejection([
  ['BLURRY_IMAGE', 'Blurry image', 'تصویر ناخوانا است'],
  ['EXPIRED_DOCUMENT', 'Expired document', 'مدرک منقضی شده است'],
  ['MISMATCH', 'Information mismatch', 'اطلاعات مطابقت ندارد'],
]);

export const BRAND = { short: 'NB', color: '#00a76f' };

// Rough rial prices, so tables and charts look like a real market.
const USDT_IRR = 1_100_000;
export const PRICE_IRR: Record<string, number> = Object.fromEntries(
  Object.entries({
    USDT: 1, USDC: 1, DAI: 1, BTC: 96_000, ETH: 3_500, BNB: 650, SOL: 180, TRX: 0.25,
    DOGE: 0.3, XRP: 2.2, ADA: 0.9, AVAX: 35, DOT: 7, LINK: 20, LTC: 100, BCH: 450,
    SHIB: 0.00002, PEPE: 0.000015, TON: 5, SUI: 4, NEAR: 5, UNI: 12, AAVE: 300,
    XLM: 0.4, HBAR: 0.3, ICP: 10, XMR: 200, ZEC: 60, PAXG: 2_700, XAUt: 2_700,
  }).map(([code, usd]) => [code, usd * USDT_IRR])
);
PRICE_IRR.IRR = 1;
