# syntax=docker/dockerfile:1.6
# Panel image — BuildKit cache mounts + lockfile-first install so source
# edits do not bust the dependency layer.
#
# IMPORTANT: After COPY --from=deps of node_modules, pnpm workspace symlinks
# are often materialized as plain directory copies of the package.json stubs.
# Re-run `pnpm install` after the full libs/ source lands so @narbit/* links
# point at the real workspace packages again.

ARG NODE_IMAGE=node:22-alpine

# ── deps ─────────────────────────────────────────────────────────────
FROM ${NODE_IMAGE} AS deps

# Registry for npm/pnpm (the CI passes an Iranian mirror; npmjs.org is unreliable from the runner network).
ARG NPM_REGISTRY=https://registry.npmjs.org/
ENV npm_config_registry=$NPM_REGISTRY

ARG NODE_OPTIONS=--max-old-space-size=2048
ENV NODE_OPTIONS=$NODE_OPTIONS
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH

RUN npm install -g pnpm@8.15.0

WORKDIR /app

# Workspace manifests only (keep this layer stable)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY turbo.json tsconfig.json ./
COPY apps/panel/package.json ./apps/panel/package.json
COPY libs/uikit/package.json ./libs/uikit/package.json
COPY libs/data/package.json ./libs/data/package.json
COPY libs/utils/package.json ./libs/utils/package.json
COPY libs/i18n/package.json ./libs/i18n/package.json
COPY libs/eslint-config/package.json ./libs/eslint-config/package.json

RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store && \
    pnpm install --frozen-lockfile --filter panel...

# ── builder ──────────────────────────────────────────────────────────
FROM ${NODE_IMAGE} AS builder

# Registry for npm/pnpm (the CI passes an Iranian mirror; npmjs.org is unreliable from the runner network).
ARG NPM_REGISTRY=https://registry.npmjs.org/
ENV npm_config_registry=$NPM_REGISTRY

ARG NODE_OPTIONS=--max-old-space-size=2048
ENV NODE_OPTIONS=$NODE_OPTIONS
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm install -g pnpm@8.15.0

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/panel/node_modules ./apps/panel/node_modules
COPY --from=deps /app/libs/uikit/node_modules ./libs/uikit/node_modules
COPY --from=deps /app/libs/data/node_modules ./libs/data/node_modules
COPY --from=deps /app/libs/utils/node_modules ./libs/utils/node_modules
COPY --from=deps /app/libs/i18n/node_modules ./libs/i18n/node_modules
COPY --from=deps /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml /app/.npmrc ./
COPY --from=deps /app/turbo.json /app/tsconfig.json ./

# Full source (deps stage only had package.json stubs for workspace libs)
COPY apps/panel ./apps/panel
COPY libs ./libs

# Re-create workspace symlinks now that real package trees exist.
# Without this, @narbit/uikit resolves to a stub dir (no src/dist) and
# Next fails with "Can't resolve '@narbit/uikit'".
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store && \
    pnpm install --frozen-lockfile --filter panel...

# Bake public env at build time (passed from CI / docker-build-*.sh)
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_PANEL_URL
ARG NEXT_PUBLIC_LANDING_URL
# Parent domain the session cookies are scoped to (e.g. `example.com`),
# so the landing site on a sibling subdomain can tell signed-in visitors
# apart. Empty keeps them host-only.
ARG NEXT_PUBLIC_SESSION_COOKIE_DOMAIN
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_SENTRY_DSN
ARG NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN
ARG NEXT_PUBLIC_POSTHOG_HOST
ARG BUILD_ENV
# Release identity. CI passes CI_COMMIT_TAG. Consumed twice: baked into the
# client bundle (lib/pwa/version.ts) and stamped into public/sw.js by the
# prebuild step, which is what makes the worker's bytes change per release and
# lets installed clients detect the update.
ARG NEXT_PUBLIC_APP_VERSION=dev
# PWA master switch. Off unless explicitly enabled, so a bad worker can be
# pulled by flipping this in CI rather than shipping a code change.
ARG NEXT_PUBLIC_ENABLE_SW=0
ENV NEXT_PUBLIC_APP_VERSION=$NEXT_PUBLIC_APP_VERSION \
    NEXT_PUBLIC_ENABLE_SW=$NEXT_PUBLIC_ENABLE_SW \
    NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_PANEL_URL=$NEXT_PUBLIC_PANEL_URL \
    NEXT_PUBLIC_LANDING_URL=$NEXT_PUBLIC_LANDING_URL \
    NEXT_PUBLIC_SESSION_COOKIE_DOMAIN=$NEXT_PUBLIC_SESSION_COOKIE_DOMAIN \
    NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN \
    NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=$NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN \
    NEXT_PUBLIC_POSTHOG_HOST=$NEXT_PUBLIC_POSTHOG_HOST \
    NEXT_PUBLIC_APP_ENV=$BUILD_ENV \
    BUILD_ENV=$BUILD_ENV

# Admin panel origin for the announcement preview. Needed at build time too:
# the root layout is prerendered into the static shell, so the
# <html data-admin-panel-origin> the preview client reads is fixed here, not
# at request time. The runner stage sets it again for the CSP frame-ancestors
# header (proxy.ts), which is per request.
ARG NARBIT_ADMIN_PANEL_ORIGIN=
ENV NARBIT_ADMIN_PANEL_ORIGIN=$NARBIT_ADMIN_PANEL_ORIGIN

# Force a clean emit if a host *.tsbuildinfo ever sneaks into the context
RUN find /app/libs -name '*.tsbuildinfo' -delete 2>/dev/null || true

RUN pnpm turbo build --filter panel --concurrency=1

# ── runner ───────────────────────────────────────────────────────────
FROM ${NODE_IMAGE} AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3001
ENV HOSTNAME=0.0.0.0

# Auth mode (lib/bff/auth-mode.ts): `legacy` | `cookie`. Server-only and read
# at request time, so this is just the image default — a runtime env on the
# container (compose / k8s) still overrides it without a rebuild.
ARG NARBIT_AUTH_MODE=legacy
ENV NARBIT_AUTH_MODE=$NARBIT_AUTH_MODE

# Admin panel origin(s) allowed to frame the announcement preview (CSP
# frame-ancestors + postMessage sender check, lib/security/csp.ts). Server-only
# and read at request time for the header, so a runtime env overrides it there;
# the <html> attribute keeps the build-time value (see builder stage).
# Empty = no framing allowed.
ARG NARBIT_ADMIN_PANEL_ORIGIN=
ENV NARBIT_ADMIN_PANEL_ORIGIN=$NARBIT_ADMIN_PANEL_ORIGIN

# UID/GID match the k8s securityContext (10001).
RUN addgroup --system --gid 10001 nodejs \
  && adduser --system --uid 10001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/apps/panel/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/panel/.next/static ./apps/panel/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/panel/public ./apps/panel/public

# Writable image-optimizer cache (an emptyDir is mounted here in k8s, where the root FS is read-only)
RUN mkdir -p apps/panel/.next/cache \
  && chown nextjs:nodejs apps/panel/.next/cache

USER nextjs

EXPOSE 3001

CMD ["node", "apps/panel/server.js"]
