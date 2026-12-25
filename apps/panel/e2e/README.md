# Panel Playwright E2E

Multi-browser smoke + authenticated UI + critical user-flow coverage
(Chromium, Firefox, WebKit, Pixel 7, iPhone 13).

## Setup

```bash
pnpm --filter panel playwright:install
pnpm --filter panel build
```

E2E boots `next start` on **`:3101`** (not `next dev` on `:3001`).

## Guest smoke (default)

```bash
pnpm --filter panel test:e2e
pnpm --filter panel test:e2e:ui
```

- Public pages: **fully loaded** (spinner gone + network idle + content)
- Protected pages: redirect to `/signin`, then sign-in **fully loaded**

## Authenticated UI (phone + password)

1. Create `apps/panel/.env.e2e`:

```bash
cp apps/panel/.env.e2e.example apps/panel/.env.e2e
```

```env
E2E_PHONE=09xxxxxxxxx
E2E_PASSWORD=YourPassword1!
# E2E_2FA_CODE=123456   # only if account has TOTP
```

2. Run:

```bash
pnpm --filter panel test:e2e:ui:auth   # Playwright UI
pnpm --filter panel test:e2e:auth      # headless
```

Auth flow: open `/signin` → enter phone/password from env → save session → visit protected pages and run flow specs.

**Done means:** page finished loading (no `در حال بارگذاری...`, `load` + `networkidle`, body content). Always use `expectPageFullyLoaded`. Verification routes may redirect away if the user is already verified — that is a pass.

**Browsers:** Chromium, Firefox, WebKit (desktop) + Pixel 7 / iPhone 13 (mobile). Mobile projects assert bottom nav + `safe-area-inset-bottom` on `/`, `/markets`, `/trade`, `/wallet`.

## Flow specs (`e2e/authenticated/`)

| Spec                     | Journey                                                         |
| ------------------------ | --------------------------------------------------------------- |
| `trade-flow.spec.ts`     | Select asset → amount → confirm → OTC order (or graceful block) |
| `deposit-flow.spec.ts`   | Crypto wallet address + fiat gateway → destination / awaiting   |
| `withdraw-flow.spec.ts`  | Crypto + fiat through confirmation / OTP shell                  |
| `markets-scroll.spec.ts` | Category tab switch must keep `window.scrollY`                  |

### Analytics

Flow specs emit parseable lines:

```text
[e2e-analytics] {"flow":"trade","page":"/trade","ttiMs":1234,"submitDurationMs":456,"outcome":"success"}
```

Fields: `ttiMs` (time-to-interactive), `submitDurationMs` (final API), `errorCodes` (graceful failures), `outcome`.

```bash
pnpm --filter panel test:e2e:auth 2>&1 | grep '\[e2e-analytics\]'
```

## Layout

```
e2e/
  auth.setup.ts              # phone/password login → storageState
  routes.ts                  # PUBLIC / PROTECTED / FLOW_ROUTES
  smoke/                     # guest
  authenticated/             # logged-in pages, mobile shell, flows
  utils/
    helpers.ts               # expectPageFullyLoaded, scroll, KYC gate
    analytics.ts             # TTI + submit timing + logFlowAnalytics
```
