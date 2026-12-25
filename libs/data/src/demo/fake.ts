// Fills a response shape from schema.json with plausible, entirely fictional values.
import schema from './schema.json';
import { banks, CURRENCY_CODES, currencies, logo, placeholderImage, PRICE_IRR, BRAND } from './configs';

export type Node = any;
export type Row = Record<string, any>;

export const DEFS = schema.defs as unknown as Record<string, Node>;

export const resolve = (node: Node): Node => (node && node.r ? DEFS[node.r] : node);

// ----------------------------------------------------------------------
// Seeded, so a reload shows the same data and edits are what disappears.

let seed = 20240101;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

export const int = (min: number, max: number) => Math.floor(random() * (max - min + 1)) + min;
export const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)];
const digits = (n: number) => Array.from({ length: n }, () => int(0, 9)).join('');

export const uuid = () =>
  'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => int(0, 15).toString(16));

// ----------------------------------------------------------------------

const FIRST = ['علی', 'مریم', 'رضا', 'سارا', 'محمد', 'زهرا', 'حسین', 'نگار', 'امیر', 'الهام'];
const LAST = ['احمدی', 'رضایی', 'محمدی', 'کریمی', 'حسینی', 'موسوی', 'جعفری', 'صادقی'];
const TITLES = [
  'جشنواره بهاره',
  'اطلاعیه سیستم',
  'طرح ویژه کاربران',
  'راهنمای خرید',
  'تنظیمات پایه',
];
const TEXT = 'این متن نمونه است و فقط برای نمایش ظاهر برنامه در نسخه آزمایشی استفاده می‌شود.';

const recentDate = (key: string) => {
  const future = /expire|ended|end_at|scheduled|_to$/.test(key);
  const offset = int(0, 45 * 24 * 60) * 60_000;
  return new Date(Date.now() + (future ? offset : -offset)).toISOString();
};

/** Price of `base` in `quote` (default rial), wobbling a few percent. */
const price = (base?: string, quote = 'IRR') => {
  const b = PRICE_IRR[base ?? ''];
  if (!b) return undefined;
  const q = quote === 'IRR' || quote === 'IRT' ? 1 : PRICE_IRR[quote] ?? 1;
  const value = (b / q) * (0.97 + random() * 0.06);
  return value >= 1000 ? String(Math.round(value)) : value.toPrecision(6);
};

const amount = (currency?: string, key = '') => {
  if (/volume/.test(key)) return String(int(50_000, 90_000_000));
  if (currency === 'IRR') return String(int(1, 900) * 1_000_000);
  if (currency === 'BTC' || currency === 'ETH') return (random() * 3).toFixed(6);
  return (random() * 5000).toFixed(2);
};

const text = (key: string, row: Row, currency?: string): string => {
  const side = key.match(/^(base|quote|source|destination|from|to|src|dst|payment|receive)_/)?.[1];
  if (side) currency = row[`${side}_currency_type`] ?? row[`${side}_currency`]?.code ?? currency;
  if (side === 'quote' && /amount/.test(key) && row.base_amount && row.base_currency_type) {
    const p = price(row.base_currency_type, currency ?? 'IRR');
    if (p) return String(Number((Number(row.base_amount) * Number(p)).toFixed(currency === 'IRR' ? 0 : 2)));
  }
  const base =
    row.base_currency_type ?? row.currency_type ?? row.currency?.code ?? row.base_currency?.code ?? row.base;
  if (/^coins$|^currencies$|currency_types$|^bases$|^quotes$|^symbol$/.test(key)) return pick(CURRENCY_CODES.slice(1));
  if (/change_(24h|7d|30d|1h)|^change$|_change$/.test(key)) return (random() * 12 - 4).toFixed(2);
  if (/^(irr_)?(high|low|open|close|ath)(_24h)?$|price|^rate$|^quote$/.test(key)) {
    const quote = /usdt|usd$/.test(key) ? 'USDT' : /irr|irt|toman|rial/.test(key) ? 'IRR' : row.quote_currency_type ?? context.quote_currency_type ?? 'IRR';
    const p = price(base ?? context.base_currency_type, quote);
    if (p) return p;
  }
  if (/^timestamp$|^at$/.test(key)) return recentDate(key);
  if (key === 'expires_in') return '120';
  if (key === 'side') return pick(['BUY', 'SELL']);
  if (key === 'ip') return `203.0.113.${int(1, 250)}`;
  if (/^(access|refresh|temp)_token$/.test(key)) return 'demo';
  if (/_uuid$|^uuid$|_id$|^id$/.test(key)) return uuid();
  if (/^day$/.test(key)) return recentDate(key).slice(0, 10);
  if (/_time$/.test(key)) return `${String(int(8, 20)).padStart(2, '0')}:00`;
  if (/usdt$|delta|drift|remainder|coefficient|variance|^TOTAL|^COUNT|bonus|usage|_unit$/.test(key))
    return amount();
  if (key === 'mime_type') return 'image/png';
  if (key === 'status_type') return 'ACTIVE';
  if (/^bank(_type|_code)?$/.test(key)) return pick(Object.keys(banks));
  if (/currency_type$/.test(key)) return pick(CURRENCY_CODES.slice(1));
  if (/^assigned_admin$|_by$/.test(key)) return 'demo.admin';
  if (/_type$|^kind$|^state$|^channel$|^priority$|^sound$|^tag$/.test(key)) return 'DEFAULT';
  if (/^city$|^province$/.test(key)) return 'تهران';
  if (/last4/.test(key)) return digits(4);
  if (/color/.test(key)) return '#00a76f';
  if (/path/.test(key)) return `/demo/${digits(6)}`;
  if (/_at$|_date$|^date|date_of|period_|_since$|_until$/.test(key)) return recentDate(key);
  if (/currency(_type|_code)?$|^base$|^quote$/.test(key)) return pick(CURRENCY_CODES.slice(1));
  if (/precision/.test(key)) return '0.01';
  if (/(logo|icon|image|hero|cover|badge|avatar|file)_?url$|^url$|file_url/.test(key))
    return /logo|icon|badge/.test(key) ? logo(BRAND.short, BRAND.color) : placeholderImage;
  if (/url|link/.test(key)) return 'https://example.com';
  if (/phone|mobile|landline/.test(key)) return `+98912${digits(7)}`;
  if (/national_(code|id)/.test(key)) return digits(10);
  if (/email/.test(key)) return `user${int(10, 999)}@example.com`;
  if (/card_number/.test(key)) return `610433${digits(10)}`;
  if (/sheba|iban/.test(key)) return `IR${digits(24)}`;
  if (/account_number/.test(key)) return digits(13);
  if (/postal/.test(key)) return digits(10);
  if (/first_name/.test(key)) return pick(FIRST);
  if (/last_name/.test(key)) return pick(LAST);
  if (/full_name|holder|owner|_by_admin$|^created_by|^updated_by|username/.test(key))
    return /admin|_by|username/.test(key) ? 'demo.admin' : `${pick(FIRST)} ${pick(LAST)}`;
  if (/percent|_rate$|^rate$|ratio/.test(key)) return (int(1, 90) / 1000).toString();
  if (
    /amount|balance|price|value|total|fee|available|blocked|profit|loss|volume|cap|limit|difference|minimum|maximum|^min|^max|pnl|reward|sum/.test(
      key
    )
  )
    return amount(currency, key);
  if (/address/.test(key))
    return key === 'address' && !row.network_type
      ? 'تهران، خیابان ولیعصر'
      : `0x${uuid().replace(/-/g, '')}`;
  if (/hash/.test(key))
    return `0x${uuid().replace(/-/g, '')}${uuid().replace(/-/g, '')}`.slice(0, 66);
  if (/html/.test(key)) return `<h2>${pick(TITLES)}</h2><p>${TEXT}</p>`;
  if (/ip_address/.test(key)) return `203.0.113.${int(1, 250)}`;
  if (/version/.test(key)) return `1.${int(0, 9)}.${int(0, 9)}`;
  if (/slug|identifier|content_key|^code$|_code$|number|reference|external/.test(key))
    return `${BRAND.short}-${digits(6)}`;
  if (/name_en|english/.test(key)) return `Sample ${int(1, 99)}`;
  if (/title|name|label|subject|question/.test(key)) return `${pick(TITLES)} ${int(1, 99)}`;
  return TEXT;
};

const enumValue = (key: string, values: readonly any[]) => {
  if (/currency/.test(key)) {
    const known = values.filter((v) => CURRENCY_CODES.includes(v) && v !== 'IRR');
    if (known.length) return pick(known);
  }
  return pick(values);
};

// ----------------------------------------------------------------------

// Values fixed by the request path (`/coins/:currency_type/...`), applied to every
// field of the same name in the response.
let context: Row = {};
export const setContext = (value: Row) => {
  context = value;
};

export function fake(node: Node, key = '', row: Row = {}, depth = 0): any {
  if (node === 's') {
    if (key === 'quote_currency' || key === 'quote_currency_type') return 'IRR';
    return text(key, row, row.currency_type ?? row.quote_currency_type);
  }
  if (node === 'n') {
    if (/page_size/.test(key)) return 20;
    if (/price|^(high|low|open|close)$/.test(key)) {
      const p = price(row.base_currency_type ?? row.currency_type, row.quote_currency_type ?? 'IRR');
      if (p) return Number(p);
    }
    if (/change|percent/.test(key)) return Number((random() * 12 - 4).toFixed(2));
    if (/total_pages|pages$/.test(key)) return 1;
    if (/^page$/.test(key)) return 1;
    if (/level/.test(key)) return int(0, 2);
    if (/priority|position|order$/.test(key)) return int(1, 10);
    return int(1, 120);
  }
  if (node === 'b') {
    if (/deleted|archived/.test(key)) return false;
    if (/active|enabled|published|verified/.test(key)) return random() > 0.2;
    return random() > 0.5;
  }
  if (!node || node === 'blob' || depth > 5) return null;
  if (node.e) return enumValue(key, node.e);
  if (node.a !== undefined) {
    return Array.from({ length: depth > 3 ? 0 : int(2, 4) }, () =>
      fake(node.a, key, row, depth + 1)
    );
  }
  const shape = resolve(node);
  if (!shape?.o) return shape?.e || typeof shape === 'string' ? fake(shape, key, row, depth) : {};

  // A currency's metadata: the real config entry, so names, logos and prices agree.
  if (shape.o.precision && shape.o.english_name && shape.o.code) {
    const typeKey = key.endsWith('_meta') ? key.replace(/_meta$/, '_type') : `${key}_type`;
    const own =
      row[typeKey] ?? context[typeKey] ??
      (/^quote/.test(key) ? 'IRR' : /^irr/.test(key) ? 'IRR' : undefined) ??
      row.currency_type ?? row.base_currency_type ?? context.currency_type ?? context.base_currency_type;
    return currencies[own ?? pick(CURRENCY_CODES.slice(1))] ?? currencies[CURRENCY_CODES[1]];
  }
  if (/currency_meta$|^meta$/.test(key) && shape.o.precision) {
    const code = key.startsWith('irr') ? 'IRR' : key.startsWith('quote') ? 'IRR' : null;
    const own = row[key.replace('_meta', '_type')] ?? row.currency_type ?? row.base_currency_type;
    return currencies[code ?? own] ?? currencies.USDT;
  }

  const out: Row = {};
  const entries = Object.entries(shape.o);
  // Currencies first: amounts and currency metas are generated to match them.
  const first = (k: string) => Number(k.endsWith('currency_type') || k === 'currency' || k.endsWith('currency_meta'));
  entries.sort(([a], [b]) => first(b) - first(a));
  entries.forEach(([name, child]) => {
    // Optional "why it failed" and soft-delete fields stay empty.
    out[name] = name in context && ((child as any) === "s" || (child as any)?.e || (child as any)?.r)
      && typeof context[name] === 'string' && !resolve(child)?.o
      ? context[name]
      : /reject|void_|deleted_at|error|fail|archived_at/.test(name)
      ? null
      : fake(child, name, { ...row, ...out }, depth + 1);
  });
  // A trade: paid and received amounts follow one price (all in rial).
  // BUY pays quote (input) for base (output); SELL is the reverse.
  if (out.side && out.base_currency?.code && 'input_amount' in out && 'applied_price' in out) {
    const unit = Number(price(out.base_currency.code, 'IRR') ?? 100_000_000);
    // Coins trade whole; everything else in thousandths, worth 5M to 500M toman.
    const whole = /^COIN/.test(out.base_currency.code);
    const quantity = whole ? String(int(1, 5)) : ((int(5, 500) * 10_000_000) / unit).toFixed(3);
    const total = String(Math.round(Number(quantity) * unit));
    const buy = out.side === 'BUY';
    Object.assign(out, {
      applied_price: String(Math.round(unit)),
      total_value: total,
      input_amount: buy ? total : quantity,
      expected_output_amount: buy ? quantity : total,
      output_amount: buy ? quantity : total,
      fee_amount: String(Math.round(Number(total) * 0.005)),
      ...('value_in_irr' in out ? { value_in_irr: total } : {}),
      ...(out.limit_price != null ? { limit_price: String(Math.round(unit)) } : {}),
    });
  }
  return out;
}
