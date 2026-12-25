/**
 * In-browser mock of the virtual card API.
 *
 * The backend has no card endpoints yet. Every function here has the exact
 * signature the real fetchers will have (see `docs/visa-card-api.md`), so the
 * hooks in `./hooks.ts` are the only place that changes when the API lands.
 *
 * State is persisted to `localStorage` per user so flows survive a reload.
 * Errors are thrown as the same `ApiError` envelope `customFetch` throws, so the
 * panel's global toaster and form-error hooks handle them unchanged.
 *
 * Mock OTP: `123456` is accepted, anything else fails with `INVALID_OTP`.
 */
import { decimalize } from "@narbit/utils";
import {
  MOCK_OTP,
  assertMockOtp as assertOtp,
  assertMockWalletBalance as assertWalletBalance,
  createMockStore,
  mockApiError as apiError,
  mockDelay as delay,
  mockUuid as uuid,
} from "../_mock/mock-utils";
import { addMockWalletDebit } from "../_mock/wallet-debit";
import { MOCK_CARD_PRODUCTS } from "./products";
import type {
  CardProduct,
  CardTopUpQuote,
  CardTransaction,
  CardTransactionPage,
  IssueCardInput,
  IssueCardQuote,
  ListCardTransactionsParams,
  RevealedCardDetails,
  TopUpCardInput,
  VirtualCard,
} from "./types";

export const MOCK_CARD_OTP = MOCK_OTP;

const REVEAL_TTL_MS = 60_000;

interface StoredSecret {
  pan: string;
  cvv: string;
}

interface StoredState {
  cards: VirtualCard[];
  secrets: Record<string, StoredSecret>;
  transactions: CardTransaction[];
}

const emptyState = (): StoredState => ({
  cards: [],
  secrets: {},
  transactions: [],
});

// v2: multi-card shape. v1 (single card) state is ignored.
const store = createMockStore<StoredState>("narbit:mock-card:v2:", emptyState);
const readState = store.read;
const writeState = store.write;

function randomDigits(n: number): string {
  let out = "";
  for (let i = 0; i < n; i++) out += Math.floor(Math.random() * 10);
  return out;
}

/** Luhn-valid 16-digit PAN on the product's BIN. */
function generatePan(product: CardProduct): string {
  const bin = product.binPreview.replace(/\s/g, "");
  const partial = bin + randomDigits(15 - bin.length);
  let sum = 0;
  for (let i = 0; i < partial.length; i++) {
    let d = Number(partial[partial.length - 1 - i]);
    if (i % 2 === 0) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return partial + ((10 - (sum % 10)) % 10);
}

function maskPan(pan: string): string {
  return `${pan.slice(0, 4)} ${pan.slice(4, 6)}•• •••• ${pan.slice(12)}`;
}

function isLive(card: VirtualCard): boolean {
  return card.status !== "TERMINATED";
}

function findProduct(productId: string): CardProduct {
  const product = MOCK_CARD_PRODUCTS.find((p) => p.id === productId);
  if (!product) {
    throw apiError(
      404,
      "CARD_PRODUCT_NOT_FOUND",
      "نوع کارت انتخاب‌شده وجود ندارد.",
      "The selected card product does not exist."
    );
  }
  return product;
}

function requireCard(state: StoredState, cardUuid: string): VirtualCard {
  const card = state.cards.find((c) => c.uuid === cardUuid && isLive(c));
  if (!card) {
    throw apiError(
      404,
      "CARD_NOT_FOUND",
      "این کارت پیدا نشد.",
      "Card not found."
    );
  }
  return card;
}

function replaceCard(state: StoredState, next: VirtualCard): VirtualCard[] {
  return state.cards.map((c) => (c.uuid === next.uuid ? next : c));
}

function computeTopUpQuote(
  product: CardProduct,
  amountUsd: string
): CardTopUpQuote {
  const amount = decimalize(amountUsd);
  const rate = decimalize(product.usdtUsdRate);
  const principalUsdt = amount.div(rate);
  const fee = principalUsdt.mul(product.topUpFeePercent).div(100).toDP(2, 0);
  return {
    amountUsd: amount.toFixed(2),
    feeUsdt: fee.toFixed(2),
    totalUsdt: principalUsdt.add(fee).toFixed(2),
    rate: rate.toFixed(),
  };
}

function validateTopUpAmount(product: CardProduct, amountUsd: string): void {
  const amount = decimalize(amountUsd);
  if (amount.lt(product.minTopUpUsd) || amount.gt(product.maxTopUpUsd)) {
    throw apiError(
      400,
      "CARD_TOPUP_OUT_OF_RANGE",
      `مبلغ شارژ باید بین ${product.minTopUpUsd} تا ${product.maxTopUpUsd} دلار باشد.`,
      `Top-up amount must be between $${product.minTopUpUsd} and $${product.maxTopUpUsd}.`,
      "VALIDATION",
      "amount"
    );
  }
}

/** Sample purchases matched to the product so demo history looks plausible. */
function seedPurchases(card: VirtualCard, now: number): CardTransaction[] {
  const byTheme: Partial<Record<string, Array<[string, string, string]>>> = {
    business: [
      ["Meta Ads", "ads", "-120.00"],
      ["Google Ads", "ads", "-85.50"],
    ],
    corporate: [
      ["AWS", "subscription", "-42.17"],
      ["Hetzner", "subscription", "-18.90"],
    ],
    "mc-world": [
      ["TikTok Ads", "ads", "-60.00"],
      ["Shopify", "subscription", "-39.00"],
    ],
  };
  const samples = byTheme[card.theme] ?? [
    ["Spotify", "subscription", "-10.99"],
    ["Amazon", "shopping", "-23.40"],
  ];
  return samples.map(([merchant, category, amount], i) => ({
    uuid: uuid(),
    cardUuid: card.uuid,
    type: "PURCHASE" as const,
    status: "COMPLETED" as const,
    amountUsd: amount,
    merchant,
    category,
    createdAt: new Date(now - (i + 1) * 86_400_000).toISOString(),
  }));
}

// ── Public API (mirrors docs/visa-card-api.md) ────────────────────────────

export async function listCardProducts(): Promise<CardProduct[]> {
  await delay(150, 300);
  return [...MOCK_CARD_PRODUCTS];
}

/** The user's live cards, newest first. */
export async function listCards(userUuid: string): Promise<VirtualCard[]> {
  await delay(250, 600);
  return readState(userUuid)
    .cards.filter(isLive)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function quoteIssueCard(
  productId: string,
  initialTopUpUsd?: string
): Promise<IssueCardQuote> {
  const product = findProduct(productId);
  const hasTopUp = decimalize(initialTopUpUsd ?? "0").gt(0);
  if (hasTopUp) validateTopUpAmount(product, initialTopUpUsd!);
  const topUp = hasTopUp ? computeTopUpQuote(product, initialTopUpUsd!) : null;
  const total = decimalize(product.issueFeeUsdt).add(topUp?.totalUsdt ?? "0");
  return {
    productId,
    issueFeeUsdt: decimalize(product.issueFeeUsdt).toFixed(2),
    topUp,
    totalUsdt: total.toFixed(2),
  };
}

export async function quoteTopUp(
  productId: string,
  amountUsd: string
): Promise<CardTopUpQuote> {
  const product = findProduct(productId);
  validateTopUpAmount(product, amountUsd);
  return computeTopUpQuote(product, amountUsd);
}

export async function issueCard(
  userUuid: string,
  input: IssueCardInput,
  availableUsdt: string
): Promise<VirtualCard> {
  await delay(900, 1600);
  const state = readState(userUuid);
  const product = findProduct(input.productId);
  if (state.cards.some((c) => isLive(c) && c.productId === product.id)) {
    throw apiError(
      409,
      "CARD_ALREADY_EXISTS",
      `شما از قبل یک کارت ${product.name} دارید. از هر نوع کارت فقط یکی می‌توانید داشته باشید.`,
      `You already have a ${product.name} card. Only one card per type is allowed.`
    );
  }
  assertOtp(input.otp);
  const quote = await quoteIssueCard(product.id, input.initialTopUpUsd);
  assertWalletBalance(availableUsdt, quote.totalUsdt);

  const now = Date.now();
  const pan = generatePan(product);
  const exp = new Date(now);
  exp.setFullYear(exp.getFullYear() + 3);

  const card: VirtualCard = {
    uuid: uuid(),
    productId: product.id,
    network: product.network,
    productName: product.name,
    theme: product.theme,
    status: "ACTIVE",
    last4: pan.slice(-4),
    maskedPan: maskPan(pan),
    expMonth: String(exp.getMonth() + 1).padStart(2, "0"),
    expYear: String(exp.getFullYear()).slice(-2),
    holderName: input.holderName.trim().toUpperCase(),
    balanceUsd: decimalize(quote.topUp?.amountUsd ?? "0").toFixed(2),
    limits: { ...product.limits, dailySpentUsd: "0", monthlySpentUsd: "0" },
    createdAt: new Date(now).toISOString(),
  };

  const transactions: CardTransaction[] = [
    {
      uuid: uuid(),
      cardUuid: card.uuid,
      type: "FEE",
      status: "COMPLETED",
      amountUsd: "0",
      walletAmountUsdt: quote.issueFeeUsdt,
      description: `کارمزد صدور ${product.name}`,
      createdAt: new Date(now).toISOString(),
    },
  ];
  if (quote.topUp) {
    transactions.unshift({
      uuid: uuid(),
      cardUuid: card.uuid,
      type: "TOPUP",
      status: "COMPLETED",
      amountUsd: quote.topUp.amountUsd,
      walletAmountUsdt: quote.topUp.totalUsdt,
      description: "شارژ اولیه از کیف پول تتر",
      createdAt: new Date(now + 1).toISOString(),
    });
  }

  writeState(userUuid, {
    cards: [card, ...state.cards],
    secrets: { ...state.secrets, [card.uuid]: { pan, cvv: randomDigits(3) } },
    transactions: [...transactions, ...state.transactions],
  });
  addMockWalletDebit(userUuid, quote.totalUsdt);
  return card;
}

export async function topUpCard(
  userUuid: string,
  input: TopUpCardInput,
  availableUsdt: string
): Promise<{ card: VirtualCard; transaction: CardTransaction }> {
  await delay(800, 1400);
  const state = readState(userUuid);
  const card = requireCard(state, input.cardUuid);
  if (card.status === "FROZEN") {
    throw apiError(
      409,
      "CARD_FROZEN",
      "این کارت مسدود موقت است. برای شارژ ابتدا آن را فعال کنید.",
      "This card is frozen. Unfreeze it before topping up."
    );
  }
  const product = findProduct(card.productId);
  assertOtp(input.otp);
  validateTopUpAmount(product, input.amountUsd);
  const quote = computeTopUpQuote(product, input.amountUsd);
  assertWalletBalance(availableUsdt, quote.totalUsdt);

  const isFirstTopUp = !state.transactions.some(
    (t) => t.cardUuid === card.uuid && t.type === "PURCHASE"
  );
  const now = Date.now();
  const transaction: CardTransaction = {
    uuid: uuid(),
    cardUuid: card.uuid,
    type: "TOPUP",
    status: "COMPLETED",
    amountUsd: quote.amountUsd,
    walletAmountUsdt: quote.totalUsdt,
    description: "شارژ از کیف پول تتر",
    createdAt: new Date(now).toISOString(),
  };
  // Seed demo purchases once the card has money so history looks realistic.
  const seeded = isFirstTopUp ? seedPurchases(card, now) : [];
  const seededSpend = seeded.reduce(
    (acc, t) => acc.add(decimalize(t.amountUsd).abs()),
    decimalize(0)
  );
  const next: VirtualCard = {
    ...card,
    balanceUsd: decimalize(card.balanceUsd)
      .add(quote.amountUsd)
      .sub(seededSpend)
      .toFixed(2),
    limits: {
      ...card.limits,
      dailySpentUsd: decimalize(card.limits.dailySpentUsd)
        .add(seededSpend)
        .toFixed(2),
      monthlySpentUsd: decimalize(card.limits.monthlySpentUsd)
        .add(seededSpend)
        .toFixed(2),
    },
  };
  writeState(userUuid, {
    ...state,
    cards: replaceCard(state, next),
    transactions: [transaction, ...seeded, ...state.transactions],
  });
  addMockWalletDebit(userUuid, quote.totalUsdt);
  return { card: next, transaction };
}

export async function setCardFrozen(
  userUuid: string,
  cardUuid: string,
  frozen: boolean
): Promise<VirtualCard> {
  await delay(400, 800);
  const state = readState(userUuid);
  const card = requireCard(state, cardUuid);
  const next: VirtualCard = { ...card, status: frozen ? "FROZEN" : "ACTIVE" };
  writeState(userUuid, { ...state, cards: replaceCard(state, next) });
  return next;
}

export async function revealCard(
  userUuid: string,
  cardUuid: string,
  otp: string
): Promise<RevealedCardDetails> {
  await delay(500, 900);
  const state = readState(userUuid);
  const card = requireCard(state, cardUuid);
  if (card.status === "FROZEN") {
    throw apiError(
      409,
      "CARD_FROZEN",
      "مشخصات کارت مسدود قابل نمایش نیست.",
      "Details of a frozen card cannot be shown."
    );
  }
  assertOtp(otp);
  const secret = state.secrets[card.uuid];
  return {
    cardUuid: card.uuid,
    pan: secret?.pan ?? "",
    cvv: secret?.cvv ?? "",
    expMonth: card.expMonth,
    expYear: card.expYear,
    holderName: card.holderName,
    expiresAt: new Date(Date.now() + REVEAL_TTL_MS).toISOString(),
  };
}

/** Mock OTP delivery — resolves with the code's expiry in seconds. */
export async function sendCardOtp(): Promise<{ expiresIn: number }> {
  await delay(300, 600);
  return { expiresIn: 120 };
}

export async function listCardTransactions(
  userUuid: string,
  params: ListCardTransactionsParams = {}
): Promise<CardTransactionPage> {
  await delay(250, 600);
  const { page = 1, pageSize = 20, type, cardUuid } = params;
  const all = readState(userUuid).transactions.filter(
    (t) => (!type || t.type === type) && (!cardUuid || t.cardUuid === cardUuid)
  );
  const start = (page - 1) * pageSize;
  return {
    items: all.slice(start, start + pageSize),
    page,
    pageSize,
    total: all.length,
    hasMore: start + pageSize < all.length,
  };
}
