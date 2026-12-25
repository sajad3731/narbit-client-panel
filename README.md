# Narbit

> Cryptocurrency and fiat trading platform — a TypeScript / Turborepo monorepo containing the marketing site, end-user panel, mobile shell, and shared libraries.

The user-facing apps are bilingual (English + Persian) with first-class RTL support. The default locale is `fa` (Persian).

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture & Project Structure](#architecture--project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Development Workflow](#development-workflow)
- [Scripts Reference](#scripts-reference)
- [Testing](#testing)
- [Code Style & Conventions](#code-style--conventions)
- [Team Roles & Responsibilities](#team-roles--responsibilities)
- [Deployment](#deployment)
- [Troubleshooting / FAQ](#troubleshooting--faq)
- [Contributing](#contributing)
- [License & Contact](#license--contact)
- [Open Questions](#open-questions)

## Overview

Narbit is a multi-surface client codebase for a cryptocurrency / fiat exchange. It ships:

- **Public landing site** — marketing pages, blog, pricing, support, and the entry funnel.
- **Authenticated trading panel** — sign-in / OTP, dashboard, wallet, trade, deposit/withdraw (crypto and fiat), history, KYC verifications, profile, referrals.
- **Mobile shell** — Expo / React Native app that wraps the panel via WebView, plus a native bridge for secure token storage.
- **Shared libraries** — generated API client, UI kit (shadcn/Radix), i18n (en/fa, RTL), and utilities.

All clients consume a single OpenAPI backend ("Narbit Backend (Beta)", see [`libs/data/api.yaml`](./libs/data/api.yaml)).

## Tech Stack

| Area               | Tooling                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Language           | TypeScript `^5.3.3`                                                                                                                            |
| Monorepo           | pnpm workspaces (`pnpm@8.15.0`) + Turborepo `^1.11.0`                                                                                          |
| Web framework      | Next.js `^14.1.0` (App Router, standalone output)                                                                                              |
| Mobile             | Expo `~52.0.0` / React Native `0.76.3`, `react-native-webview`, `expo-secure-store`                                                            |
| UI                 | React `^18.2.0`, Tailwind CSS `^4.1.17`, shadcn-style components on Radix UI primitives                                                        |
| Data fetching      | TanStack Query `^5.59.0`                                                                                                                       |
| API client codegen | Orval `^7.3.0` (OpenAPI → React Query hooks + fetch)                                                                                           |
| Forms / validation | `react-hook-form` `^7.68`, `zod` `^4.1`, `@hookform/resolvers` `^5.2`                                                                          |
| State              | Zustand `^5.0.2`                                                                                                                               |
| Charts / dates     | Recharts `2.15.4`, `date-fns` `^4.1`, `date-fns-jalali`, `jalali-moment`                                                                       |
| i18n               | Custom `@narbit/i18n` middleware (Negotiator + `@formatjs/intl-localematcher`)                                                                 |
| Observability      | Sentry: `@sentry/nextjs` in panel, `@sentry/browser` in landing. DSN per app, set in CI (see `.gitlab-ci.yml`)                                 |
| Toolchain          | Prettier `^3.2.5`, ESLint `^8.56`, `next lint`, Vitest `^1.2` / `^4.0`, Storybook `^10.1.4`, Playwright `^1.57` (browser-mode Vitest in uikit) |
| Container / deploy | Docker (Alpine Node 18 / Nginx Alpine), GitLab CI → Arvan Cloud Kubernetes (`ir-thr-ba1` zone, namespace `dev`)                                |

## Architecture & Project Structure

```
.
├── apps/
│   ├── landing/    # Next.js 14 marketing site (port 3000)
│   ├── mobile/     # Expo / React Native shell + WebView around panel
│   └── panel/      # Next.js 14 authenticated trading panel (port 3001)
├── libs/
│   ├── data/       # Orval-generated OpenAPI client + custom fetch
│   ├── i18n/       # Next.js i18n middleware, en/fa locales, fonts
│   ├── uikit/      # shadcn/Radix UI components + Storybook
│   └── utils/      # Pure TS utilities (format, convert, calculate, ...)
├── .gitlab-ci.yml  # GitLab pipeline: build + deploy on tags
├── docker-compose.yml
├── pnpm-workspace.yaml
├── turbo.json
└── package.json
```

### Apps & libraries

| Workspace                      | Package name     | Role                                                                                      | Entry                                                               |
| ------------------------------ | ---------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [apps/landing](./apps/landing) | `landing`        | Public marketing site (bilingual, SEO)                                                    | [`app/[lang]/layout.tsx`](./apps/landing/app/%5Blang%5D/layout.tsx) |
| [apps/panel](./apps/panel)     | `panel`          | Authenticated user trading panel (wallet, trade, deposit/withdraw, history, profile, KYC) | [`app/layout.tsx`](./apps/panel/app/layout.tsx)                     |
| [apps/mobile](./apps/mobile)   | `@narbit/mobile` | Expo app wrapping the panel in a WebView, bridge for native token storage                 | [`App.tsx`](./apps/mobile/App.tsx)                                  |
| [libs/uikit](./libs/uikit)     | `@narbit/uikit`  | Component library (shadcn on Radix), `UIKitProvider`, theming, RTL, Storybook             | [`src/index.ts`](./libs/uikit/src/index.ts)                         |
| [libs/data](./libs/data)       | `@narbit/data`   | OpenAPI-generated client + TanStack Query hooks + auth-aware `customFetch`                | [`src/index.ts`](./libs/data/src/index.ts)                          |
| [libs/i18n](./libs/i18n)       | `@narbit/i18n`   | Locale config, Next.js middleware, en/fa dictionaries, fonts                              | [`src/index.ts`](./libs/i18n/src/index.ts)                          |
| [libs/utils](./libs/utils)     | `@narbit/utils`  | Format / convert / calculate / validate helpers (with Vitest)                             | [`src/index.ts`](./libs/utils/src/index.ts)                         |

Libraries are consumed via the `workspace:*` protocol; TS path aliases in the root [`tsconfig.json`](./tsconfig.json) (`@narbit/uikit`, `@narbit/data`, `@narbit/utils`, `@narbit/i18n`) point straight at each lib's `src/`, so changes don't require a rebuild during development.

### Data flow

1. **UI** (panel / landing / mobile) renders React components from `@narbit/uikit`.
2. **Hooks** (TanStack Query, generated by Orval into [`libs/data/src/generated/api.ts`](./libs/data/src/generated/api.ts)) call into…
3. **`customFetch`** ([`libs/data/src/custom-fetch.ts`](./libs/data/src/custom-fetch.ts)), which:
   - Prefixes `NEXT_PUBLIC_API_URL` (or `window.__API_BASE_URL__` at runtime).
   - Attaches `Authorization: Bearer <token>` via a getter registered by the app at boot.
   - On `401`, invokes the app-registered `onUnauthorized` callback (panel calls `logout()` + `router.replace('/signin')`).
4. **Backend** (Narbit Backend Beta) returns JSON; errors are thrown as the parsed body so React Query surfaces them in `error`.
5. **State** that doesn't live in React Query (auth, OTP flow, etc.) is held in Zustand stores (see [`apps/panel/lib/auth/auth-store.ts`](./apps/panel/lib/auth/auth-store.ts)).
6. **Locale** is resolved by the `@narbit/i18n` middleware ([`libs/i18n/src/middleware.ts`](./libs/i18n/src/middleware.ts)) — default `fa` is rewritten in-place, `en` redirects to `/en/...`, and the cookie `NEXT_LOCALE` is persisted.

## Prerequisites

- **Node.js** `>= 18` (Dockerfiles pin `node:18-alpine`).
- **pnpm** `8.15.0` (declared via `packageManager` in [`package.json`](./package.json)).
- **macOS / Linux / WSL** for development. Windows native is untested.
- For **mobile**: Xcode (iOS) and/or Android Studio + JDK, and the [Expo / EAS CLI](https://docs.expo.dev/build/setup/) if you build via EAS.
- For **Docker / CI parity**: Docker `>= 20` and access to the Arvan Cloud container registry (configured via GitLab CI variables — not required for local dev).
- An accessible **Narbit Backend** instance (set `NEXT_PUBLIC_API_URL`).

## Getting Started

### 1. Clone

```bash
git clone git@github.com:example/repo.git Narbit
cd Narbit
```

### 2. Install

```bash
pnpm install
```

### 3. Configure environment

Copy the root example and adjust as needed. Each Next.js app also reads its own `.env.local`:

```bash
cp .env.example .env.local
# Optional per-app overrides
cp .env.example apps/panel/.env.local
cp .env.example apps/landing/.env.local
```

At minimum, set `NEXT_PUBLIC_API_URL` to a reachable backend (no trailing slash).

### 4. (Optional) Regenerate the API client

Only needed if [`libs/data/api.yaml`](./libs/data/api.yaml) has changed:

```bash
pnpm generate:api
```

### 5. Run

The quickest way in is the interactive dev console:

```bash
./narbit                    # or: pnpm narbit / pnpm start
```

It lists every task in one menu: dev servers, checks, builds, Docker, Git and tools. The Git tab creates merge requests (via GitLab push options), release tags with a major/minor/patch bump per stage (`X.Y.Z-dev|beta|prod`; pushing a tag deploys that stage), release notes and branches. Move with the arrow keys or press a number, then Enter to run. Single keys toggle run modes: `h` HTTPS, `a` cookie/BFF auth, `c` CSP, `t` API target (local/dev/beta/prod), `n` LAN, `p` port. Modes are saved in `.narbit/cli.conf` (gitignored). For scripts and CI, run an action by id with flags, e.g. `./narbit dev:panel --https --bff` or `./narbit gate`; `./narbit list` and `./narbit --help` show the rest.

To run things by hand instead, start everything in parallel via Turbo:

```bash
pnpm dev
```

Or run a single app:

```bash
pnpm --filter landing dev   # http://localhost:3000
pnpm --filter panel dev     # http://localhost:3001
```

Storybook for the UI kit:

```bash
pnpm storybook              # http://localhost:6006
```

Mobile:

```bash
pnpm mobile                 # expo start --dev-client
pnpm mobile:ios             # expo run:ios
pnpm mobile:android         # expo run:android
pnpm mobile:prebuild        # regenerate native projects
```

### 6. Build for production

```bash
pnpm build                  # builds every app + lib via Turbo
pnpm --filter panel build   # build a single app
```

Run a built Next.js app locally:

```bash
pnpm --filter panel start   # http://localhost:3001
pnpm --filter landing start # http://localhost:3000
```

### Ports

| Service           | URL                   |
| ----------------- | --------------------- |
| Landing (Next.js) | http://localhost:3000 |
| Panel (Next.js)   | http://localhost:3001 |
| Storybook (uikit) | http://localhost:6006 |

## Environment Variables

Variables are read at build/runtime by Next.js / Vite / Expo. Place each in the file noted below.

| Name                                | Required?            | Where                                                                    | Description                                                                                                                                      | Example                            |
| ----------------------------------- | -------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| `NEXT_PUBLIC_API_URL`               | Yes (panel, landing) | `.env.local` or `apps/<app>/.env.local`                                  | Base URL for the Narbit backend used by `@narbit/data`. No trailing slash.                                                                       | `https://example.com` |
| `NEXT_PUBLIC_BASE_URL`              | No                   | `apps/panel/.env.local`, `apps/landing/.env.local`                       | Public canonical URL used in metadata, sitemaps, OG tags. Falls back to a hard-coded dev URL if unset.                                           | `https://narbit.com`               |
| `SENTRY_DSN`                        | No                   | `apps/panel/.env.local` (server)                                         | Sentry DSN for the panel server runtime. Defaults to `NEXT_PUBLIC_SENTRY_DSN`. No DSN = Sentry off.                                              | `https://...@sentry.example.com/1` |
| `NEXT_PUBLIC_SENTRY_DSN`            | No                   | `apps/panel/.env.local`, `apps/landing/.env.local` (client)              | Sentry DSN for the browser runtime. Landing has its own Sentry project (CI: `*_LANDING_SENTRY_DSN`); empty = off.                                | `https://...@sentry.example.com/1` |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | No                   | `apps/panel/.env.local`, `apps/landing/.env.local`; Docker `*-prod` only | PostHog project token (public; inlined into the client). Init only in production when token and host are set. Not baked into `*-beta` CI images. | `phc_...`                          |
| `NEXT_PUBLIC_POSTHOG_HOST`          | No                   | `apps/panel/.env.local`, `apps/landing/.env.local`; Docker `*-prod` only | PostHog ingestion host. Init only in production when token and host are set. Not baked into `*-beta` CI images.                                  | `https://us.i.posthog.com`         |
| `NEXT_PUBLIC_APP_VERSION`           | No                   | panel build env                                                          | Release id: the Sentry `release` (client and server) and the PWA version. CI passes the git tag.                                                 | `1.1.26-beta`                      |
| `NEXT_PUBLIC_APP_ENV`               | No                   | Docker only (from `BUILD_ENV`)                                           | Sentry `environment` (`dev`, `beta`, `prod`). Set by the Dockerfiles; not needed locally.                                                        | `beta`                             |
| `EXPO_PUBLIC_API_URL`               | No                   | `apps/mobile/.env`                                                       | Backend base URL for the mobile bridge.                                                                                                          | `https://api.narbit.com`           |
| `EXPO_PUBLIC_PANEL_URL`             | No                   | `apps/mobile/.env`                                                       | Panel URL the mobile WebView loads. Defaults to `http://10.0.2.2:3001` (Android emulator) or `http://localhost:3001` (iOS sim).                  | `http://192.168.1.100:3001`        |
| `NODE_ENV`                          | Auto                 | —                                                                        | Set by Next.js / Vite / Docker; influences cookies, console stripping, Sentry.                                                                   | `production`                       |

CI/CD additionally requires (configured in GitLab project settings, **not** committed):

| Name                                                                           | Used by                      | Purpose                                                   |
| ------------------------------------------------------------------------------ | ---------------------------- | --------------------------------------------------------- |
| `CI_REGISTRY`, `CI_REGISTRY_USER`, `CI_REGISTRY_PASSWORD`, `CI_REGISTRY_IMAGE` | `.gitlab-ci.yml` build jobs  | Docker registry login + image tag.                        |
| `ARVAN_API_TOKEN`                                                              | `.gitlab-ci.yml` deploy jobs | Bearer token to PATCH Arvan Cloud Kubernetes deployments. |

> Real secrets must **never** be committed — `.env.local`, `.env.*.local`, `.vercel`, etc. are already in [`.gitignore`](./.gitignore).

## Development Workflow

### Branching

The remote shows a trunk-style flow:

- `main` — protected, deployable.
- Topic branches (e.g. `dev-feat-landing-markets`) — feature work, merged via MR.

If your team has a different convention, codify it here and link the MR template.

### Commit messages

Recent history follows **Conventional Commits**:

```
feat(panel): implement fiat withdrawal flow with enhanced UI
fix(panel): improve password requirements and reset flow
refactor(panel): clean up unused code in deposit components
feat(api): add user restriction status endpoint and related models
```

Scope is usually the workspace (`panel`, `landing`, `api`, `uikit`). No commit lint hook is configured today, so this is a convention rather than an enforcement.

### Merge request process

1. Branch from `main`.
2. Push to GitLab (`origin`); CI does not run on branches today — the pipeline only triggers on **tags** (see [Deployment](#deployment)).
3. Open a Merge Request in GitLab; request review.
4. Before pushing, run locally:
   ```bash
   pnpm lint
   pnpm type-check
   pnpm --filter @narbit/utils test:run
   pnpm format
   ```
5. After merge, tag `main` to ship (see [Deployment](#deployment)).

### Adding a new feature end-to-end (example: a new panel route)

1. **API**: if the backend exposes new endpoints, update [`libs/data/api.yaml`](./libs/data/api.yaml) and run:
   ```bash
   pnpm generate:api
   ```
   This regenerates [`libs/data/src/generated/api.ts`](./libs/data/src/generated/api.ts) (hooks, fetchers, query keys) and `libs/data/src/generated/model/`.
2. **Route**: create `apps/panel/app/[lang]/(dashboard)/<feature>/page.tsx` (use the `(dashboard)` route group for auth-guarded pages — its layout wraps children in `<AuthGuard>`).
3. **Components**: colocate route-only UI under `_components/` (e.g. [`apps/panel/app/[lang]/(dashboard)/withdraw/fiat/_components/`](./apps/panel/app/%5Blang%5D/%28dashboard%29/withdraw/fiat/_components)). Reuse primitives from `@narbit/uikit`.
4. **Data hooks**: import the generated hook (e.g. `useGetWalletBalance(...)`) from `@narbit/data`. The hook automatically goes through `customFetch` with the bearer token.
5. **State**: prefer React Query for server state; use a Zustand store under `apps/panel/lib/<feature>/` for client-only state.
6. **i18n**: add new strings to [`libs/i18n/locales/{en,fa}/panel.json`](./libs/i18n/locales) and read them via `getDictionary(...)`.
7. **Test** any non-trivial pure logic in `libs/utils/src/tests` (Vitest).

### Regenerating API clients / types

Whenever the backend OpenAPI spec changes:

```bash
# 1. Replace libs/data/api.yaml with the latest OpenAPI document
# 2. Regenerate
pnpm generate:api
# 3. Commit the regenerated libs/data/src/generated/* files
```

Configuration lives in [`libs/data/orval.config.ts`](./libs/data/orval.config.ts).

## Scripts Reference

### Root

| Script                 | Command                                       | Purpose                                            |
| ---------------------- | --------------------------------------------- | -------------------------------------------------- |
| `pnpm narbit`          | `bash scripts/cli/narbit.sh`                  | Interactive dev console (same as `./narbit`).      |
| `pnpm start`           | `bash scripts/cli/narbit.sh`                  | Alias for `pnpm narbit`.                           |
| `pnpm dev`             | `turbo run dev`                               | Run dev servers for every workspace in parallel.   |
| `pnpm build`           | `turbo run build`                             | Build every app + lib (respects dependency graph). |
| `pnpm lint`            | `turbo run lint`                              | Run lint across workspaces.                        |
| `pnpm type-check`      | `turbo run type-check`                        | Run `tsc --noEmit` across workspaces.              |
| `pnpm format`          | `prettier --write "**/*.{ts,tsx,md}"`         | Format the whole repo.                             |
| `pnpm storybook`       | `pnpm --filter @narbit/uikit storybook`       | Storybook for the UI kit.                          |
| `pnpm storybook:build` | `pnpm --filter @narbit/uikit build-storybook` | Static Storybook build.                            |
| `pnpm mobile`          | `pnpm --filter @narbit/mobile start`          | Start Expo dev client.                             |
| `pnpm mobile:ios`      | `pnpm --filter @narbit/mobile ios`            | Build + run iOS via `expo run:ios`.                |
| `pnpm mobile:android`  | `pnpm --filter @narbit/mobile android`        | Build + run Android via `expo run:android`.        |
| `pnpm mobile:prebuild` | `pnpm --filter @narbit/mobile prebuild`       | Regenerate native projects.                        |
| `pnpm generate:api`    | `pnpm --filter @narbit/data generate`         | Regenerate Orval API client from `api.yaml`.       |

### Per-app

| App              | dev                       | build                                | start / preview      | lint        | type-check     | e2e                                  |
| ---------------- | ------------------------- | ------------------------------------ | -------------------- | ----------- | -------------- | ------------------------------------ |
| `panel`          | `next dev -p 3001`        | `next build`                         | `next start -p 3001` | `next lint` | `tsc --noEmit` | Playwright (Chromium/Firefox/WebKit) |
| `landing`        | `next dev`                | `next build`                         | `next start`         | `next lint` | `tsc --noEmit` | —                                    |
| `@narbit/mobile` | `expo start --dev-client` | `eas build --platform {ios,android}` | n/a                  | n/a         | `tsc --noEmit` | —                                    |

### Per-lib

| Lib             | build | dev           | test                                       |
| --------------- | ----- | ------------- | ------------------------------------------ |
| `@narbit/uikit` | `tsc` | `tsc --watch` | `vitest` (Storybook + Playwright Chromium) |
| `@narbit/data`  | `tsc` | `tsc --watch` | — (codegen via `orval`)                    |
| `@narbit/utils` | `tsc` | `tsc --watch` | `vitest` / `vitest run`                    |
| `@narbit/i18n`  | `tsc` | `tsc --watch` | —                                          |

## Testing

- **Unit tests** live in [`libs/utils/src/tests/`](./libs/utils/src/tests) and run with **Vitest**:

  ```bash
  pnpm --filter @narbit/utils test       # watch mode
  pnpm --filter @narbit/utils test:run   # single run
  ```

  Config: [`libs/utils/vitest.config.ts`](./libs/utils/vitest.config.ts). Coverage reporters: `text`, `json`, `html` (v8 provider).

- **UI kit tests** are Storybook stories driven by Vitest in **browser mode** via Playwright (Chromium):

  ```bash
  pnpm --filter @narbit/uikit exec vitest run
  ```

  Config: [`libs/uikit/vitest.config.ts`](./libs/uikit/vitest.config.ts).

- **Panel E2E** lives in [`apps/panel/e2e/`](./apps/panel/e2e) and runs with **Playwright** across Chromium, Firefox, and WebKit:

  ```bash
  # one-time browsers (uses npmmirror if Microsoft CDN is geo-blocked)
  pnpm --filter panel playwright:install

  # production build required (E2E starts `next start` on :3101 — not `next dev`)
  pnpm --filter panel build
  pnpm --filter panel test:e2e            # Chromium + Firefox + WebKit guest smoke
  pnpm --filter panel test:e2e:chromium   # one browser
  pnpm --filter panel test:e2e:ui         # interactive UI mode

  # optional: authenticated UI (real login + desktop/mobile browsers)
  # fill apps/panel/.env.e2e with E2E_PHONE + E2E_PASSWORD
  pnpm --filter panel test:e2e:ui:auth
  pnpm --filter panel test:e2e:auth
  ```

  Config: [`apps/panel/playwright.config.ts`](./apps/panel/playwright.config.ts). Guest suite covers every panel route (fully loaded public pages; protected pages redirect to `/signin`). Authenticated suite logs in via `/signin` with `E2E_PHONE`/`E2E_PASSWORD`, then visits all protected pages on Chromium/Firefox/WebKit + Pixel 7 / iPhone 13 (bottom nav + safe-area). Verification routes may redirect if already verified. Base URL: `http://127.0.0.1:3101`.

- **CI coverage**: the GitLab pipeline does not currently run tests — it only builds Docker images on tags. Treat local `pnpm lint && pnpm type-check && pnpm --filter @narbit/utils test:run` as the pre-merge gate.

## Code Style & Conventions

- **Prettier** ([`.prettierrc`](./.prettierrc)): 2-space tabs, double quotes, semicolons, `trailingComma: es5`, `printWidth: 80`.
- **ESLint** is wired per-app:
  - Next apps (`panel`, `landing`) use `next lint` with `eslint-config-next`.
- **TypeScript** is `strict: true` everywhere. Path aliases are centralized in the root [`tsconfig.json`](./tsconfig.json).
- **Imports**: keep them at the top of the file (no dynamic `import()` for plain module access). See [`no-inline-imports`](./.cursor) cursor rule.
- **Switch statements** on TS unions/enums should be exhaustive (`never` default branch).
- **Folder patterns** (Next App Router):
  - Route groups `(dashboard)`, `(auth)`, `(verification)` for layout segmentation without affecting URLs.
  - `_components/` for route-private React components.
  - `[lang]/` dynamic segment owned by `@narbit/i18n`.
- **Naming**: kebab-case files for components (`amount-card.tsx`), camelCase for stores/helpers (`auth-store.ts` is the exception, see existing code), PascalCase for React component names.
- **Styling**: Tailwind v4 with `@theme`-based config. Each Next app imports `@narbit/uikit/styles/globals.css` for the design tokens.
- **i18n**: never hardcode user-facing strings; add them to [`libs/i18n/locales/{en,fa}/<namespace>.json`](./libs/i18n/locales) and load via `getDictionary`.
- **Locale / RTL**: persisted via the `NEXT_LOCALE` cookie; `fa` is default and rewrites in-place, `en` redirects under `/en`. The IRANYekanXFaNum font is loaded for Persian.
- **AI guidance**: shared Cursor workspace rules live under `.cursor/`. See [`no-inline-imports`](./.cursor) and [`typescript-exhaustive-switch`](./.cursor).

## Team Roles & Responsibilities

Adapt to your team — these are the natural seams in this codebase.

| Role                        | Owns                                                                                                    | Typical tasks                                                                                                                          | Key files                                                                                                                                                                                                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend (Web)**          | [`apps/panel`](./apps/panel), [`apps/landing`](./apps/landing), [`libs/uikit`](./libs/uikit)            | Routes, components, forms, theming, RTL, i18n strings.                                                                                 | [`apps/panel/app/[lang]`](./apps/panel/app/%5Blang%5D), [`libs/uikit/src/components/ui`](./libs/uikit/src/components/ui), [`libs/uikit/stories`](./libs/uikit/stories)                                                                                                     |
| **Mobile**                  | [`apps/mobile`](./apps/mobile)                                                                          | Expo config, native WebView bridge, secure storage, native builds via EAS.                                                             | [`apps/mobile/App.tsx`](./apps/mobile/App.tsx), [`apps/mobile/src/screens/WebViewScreen.tsx`](./apps/mobile/src/screens/WebViewScreen.tsx), [`apps/mobile/eas.json`](./apps/mobile/eas.json)                                                                               |
| **Platform / Data**         | [`libs/data`](./libs/data), [`libs/i18n`](./libs/i18n), [`libs/utils`](./libs/utils)                    | Orval codegen, `customFetch`, i18n middleware, shared helpers. Auth/OTP lives in panel Zustand stores.                                 | [`libs/data/orval.config.ts`](./libs/data/orval.config.ts), [`libs/data/src/custom-fetch.ts`](./libs/data/src/custom-fetch.ts), [`libs/i18n/src/middleware.ts`](./libs/i18n/src/middleware.ts), [`apps/panel/lib/auth/auth-store.ts`](./apps/panel/lib/auth/auth-store.ts) |
| **DevOps / Release**        | [`.gitlab-ci.yml`](./.gitlab-ci.yml), `apps/*/Dockerfile`, [`docker-compose.yml`](./docker-compose.yml) | CI pipelines, Docker images, Arvan Cloud Kubernetes deploys, registry secrets.                                                         | [`.gitlab-ci.yml`](./.gitlab-ci.yml), [`apps/panel/Dockerfile`](./apps/panel/Dockerfile), [`apps/landing/Dockerfile`](./apps/landing/Dockerfile)                                                                                                                           |
| **QA**                      | All apps                                                                                                | Manual regression of OTP / signin, wallet, trade, deposit/withdraw flows; bilingual & RTL checks. Owns Vitest suites where they exist. | [`libs/utils/src/tests`](./libs/utils/src/tests), [`libs/uikit/stories`](./libs/uikit/stories)                                                                                                                                                                             |
| **Design / Design Systems** | [`libs/uikit`](./libs/uikit) tokens + stories, fonts in [`libs/i18n/fonts`](./libs/i18n/fonts)          | Tokens, dark/light theming via `next-themes`, Storybook documentation.                                                                 | [`libs/uikit/src/styles`](./libs/uikit/src/styles), [`libs/uikit/scripts/generate-theme.js`](./libs/uikit/scripts)                                                                                                                                                         |
| **Product / PM**            | Roadmap & locale copy                                                                                   | Coordinate with backend on the OpenAPI contract; own en/fa copy.                                                                       | [`libs/i18n/locales`](./libs/i18n/locales), [`libs/data/api.yaml`](./libs/data/api.yaml)                                                                                                                                                                                   |
| **Tech Lead**               | Cross-cutting concerns                                                                                  | Turbo pipeline, dependency hygiene, monorepo-wide refactors, security review.                                                          | [`turbo.json`](./turbo.json), [`pnpm-workspace.yaml`](./pnpm-workspace.yaml), [`tsconfig.json`](./tsconfig.json)                                                                                                                                                           |

> The backend itself lives outside this repo; backend engineers interact with these clients only through [`libs/data/api.yaml`](./libs/data/api.yaml).

## Deployment

### Environments

| Environment   | URL pattern                          | Source                                |
| ------------- | ------------------------------------ | ------------------------------------- |
| Local         | `http://localhost:{3000,3001}`       | `pnpm dev`                            |
| Dev (backend) | `https://example.com`   | seen in `.env.local`                  |
| Beta          | `https://example.com` | hard-coded fallback in panel metadata |

Confirm staging/production hosts with the DevOps owner; the public domain is referenced as `narbit.com` in landing fallbacks but should be set explicitly via `NEXT_PUBLIC_BASE_URL`.

### How deploys are triggered

The GitLab pipeline ([`.gitlab-ci.yml`](./.gitlab-ci.yml)) runs **only on tag pushes** (`only: tags`) and has two stages:

1. **build** — `build:landing`, `build:panel` each `docker build -f apps/<app>/Dockerfile` and push `${CI_REGISTRY_IMAGE}/<app>:${CI_COMMIT_TAG}`.
2. **deploy** — `deploy:landing`, `deploy:panel` `PATCH` the matching Arvan Cloud Kubernetes deployment (`namespace: dev`, zone `ir-thr-ba1`) to roll the new image. Uses `ARVAN_API_TOKEN`.

To ship:

```bash
git checkout main && git pull
git tag v1.2.3
git push origin v1.2.3
```

CI will build and roll out both web targets for that tag.

### Local Docker

```bash
docker compose up --build           # builds landing, panel
# landing -> http://localhost:3000
# panel   -> http://localhost:3001
```

The `panel` and `landing` images use Next.js `output: "standalone"`.

### Rollback

Re-deploy a previous tag's image:

```bash
# Manually PATCH the K8s deployment back to the prior tag
curl -X PATCH \
  "${ARVAN_API_URL}/namespaces/${ARVAN_NAMESPACE}/deployments/<project>-<app>" \
  -H "Authorization: Bearer ${ARVAN_API_TOKEN}" \
  -H "Content-Type: application/strategic-merge-patch+json" \
  -d '{"spec":{"template":{"spec":{"containers":[{"name":"<project>-<app>","image":"<registry>/<app>:<previous-tag>"}]}}}}'
```

Or re-run the `deploy:*` job for the previous tag from the GitLab UI.

### Secrets management

- Local: `.env.local` files (gitignored).
- CI: GitLab CI/CD variables (`ARVAN_API_TOKEN`, `CI_REGISTRY_*`).
- Runtime in the container: env vars injected by the Kubernetes Deployment (not committed).

### Mobile releases

Mobile builds use **EAS** ([`apps/mobile/eas.json`](./apps/mobile/eas.json)):

```bash
pnpm --filter @narbit/mobile exec eas build --platform ios --profile production
pnpm --filter @narbit/mobile exec eas build --platform android --profile production
```

`extra.eas.projectId` in [`apps/mobile/app.json`](./apps/mobile/app.json) is currently a placeholder (`your-project-id`) — set it before your first EAS build.

## Troubleshooting / FAQ

1. **`pnpm install` fails or peer-dep warnings explode.**
   The repo uses `shamefully-hoist=true` and `strict-peer-dependencies=false` (see [`.npmrc`](./.npmrc)). Make sure you're on pnpm `8.15.0` (`corepack enable && corepack prepare pnpm@8.15.0 --activate`).

2. **Port already in use (3000 / 3001).**

   ```bash
   lsof -ti:3001 | xargs kill -9
   ```

   Or run a single app with a different port: `pnpm --filter panel exec next dev -p 4001`.

3. **API calls 401 immediately / instant redirect to `/signin`.**
   `customFetch` calls the registered `onUnauthorized` handler on any 401. Check that `NEXT_PUBLIC_API_URL` is correct, your access token is fresh, and the panel `Providers` component has called `setAccessTokenGetter` (it does on mount).

4. **API hooks are missing / out of date after backend changes.**
   Regenerate: `pnpm generate:api`. Commit the regenerated `libs/data/src/generated/*`.

5. **Lockfile mismatch in Docker / CI.**
   The Dockerfiles run `pnpm install --frozen-lockfile`. After changing `package.json`, run `pnpm install` locally and commit the updated `pnpm-lock.yaml`.

6. **Tailwind classes don't apply inside `@narbit/uikit` components.**
   Each app's [`tailwind.config.ts`](./apps/panel/tailwind.config.ts) includes `libs/uikit/src/**/*` in `content`. If you add a new lib that emits classes, add it to every consumer's content globs.

7. **Persian/RTL doesn't render correctly in Storybook or a new app.**
   Wrap your tree in `<UIKitProvider direction="rtl" locale="fa">` and import `@narbit/uikit/styles/globals.css`. The `html[dir]` attribute is set by the provider.

8. **Mobile WebView shows a connection error on a physical device.**
   The default Android emulator address (`10.0.2.2`) won't work on real hardware. Set `EXPO_PUBLIC_PANEL_URL=http://<your-LAN-ip>:3001` and restart Expo. Same for `EXPO_PUBLIC_API_URL`.

9. **Sentry events from local development.**
   Leave `NEXT_PUBLIC_SENTRY_DSN` (and `SENTRY_DSN`) empty: without a DSN the SDK is never initialised and every capture call is a no-op. CI supplies the DSN for dev, beta and prod images.

10. **`pnpm build` fails inside a single lib due to stale `dist/`.**
    Clean and rebuild: `pnpm -w exec rm -rf "libs/*/dist" "libs/*/.turbo" && pnpm build`.

## Contributing

1. Read [Development Workflow](#development-workflow) and [Code Style & Conventions](#code-style--conventions).
2. Create a branch off `main`.
3. Make changes, add/extend tests in `libs/utils` where applicable.
4. Run `pnpm format && pnpm lint && pnpm type-check` locally — these are the de-facto required checks.
5. Open a Merge Request in GitLab with a Conventional Commit-style title (`feat(panel): ...`).

## License & Contact

No `LICENSE` file is committed at the repository root; treat the code as **proprietary / all rights reserved** until explicitly licensed. Source of truth:

- Repository: `git@github.com:example/repo.git`
- Issue tracker & MRs: GitLab (same host).

For access, credentials, or release coordination, contact the project maintainers via the GitLab project.

---

## Open Questions

The following could not be confirmed from the repo alone — please verify and replace these notes with concrete answers:

- **License**: no `LICENSE` file exists. Confirm intended license (proprietary vs. open source) and add it.
- **Production domain(s)**: landing falls back to `https://narbit.com`, panel metadata to `https://example.com`. Confirm the real prod/staging hostnames.
- **Branching model**: only `main` and one feature branch are visible on `origin`. Confirm whether the team uses trunk-based, GitFlow, or another convention, and whether `main` is protected.
- **Required CI checks**: the GitLab pipeline currently runs **only on tags** and does not lint/type-check/test on MR. Confirm whether MR-time CI exists elsewhere (e.g. local hooks, GitHub mirror) or should be added.
- **Production Sentry**: the panel's prod DSN defaults to Bugsink in [`.gitlab-ci.yml`](./.gitlab-ci.yml) and [`scripts/docker-build-lib.sh`](./scripts/docker-build-lib.sh); landing's prod DSN is empty (off). Dev and beta report to Sentry SaaS through the `example.com` egress proxy. Confirm the canonical prod DSN for both apps.
- **EAS project ID**: `apps/mobile/app.json` still has `"projectId": "your-project-id"`. Replace with the real EAS project ID before the first build.
- **Deployment environments**: `.gitlab-ci.yml` always deploys to `namespace: dev`. Confirm how staging and production deployments are gated (separate pipelines, branch-based, manual approval).
- **`apps/panel/app/[lang]/(app)/`** is an empty route group — confirm whether it's reserved for future routes or can be removed.
- **Test coverage targets**: no thresholds are configured in Vitest. Confirm whether to enforce a coverage gate.
