# syntax=docker/dockerfile:1.6
# Landing image — BuildKit-oriented, Node 22.
#
# IMPORTANT: Re-run pnpm install after COPY of full libs/ so workspace
# symlinks are not left as materialized stubs from the deps stage.

ARG NODE_IMAGE=node:22-alpine

# ── deps ─────────────────────────────────────────────────────────────
FROM ${NODE_IMAGE} AS deps

ARG NODE_OPTIONS=--max-old-space-size=2048
ENV NODE_OPTIONS=$NODE_OPTIONS
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH

RUN npm install -g pnpm@8.15.0

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY turbo.json tsconfig.json ./
COPY apps/landing/package.json ./apps/landing/package.json
COPY libs/uikit/package.json ./libs/uikit/package.json
COPY libs/data/package.json ./libs/data/package.json
COPY libs/utils/package.json ./libs/utils/package.json
COPY libs/i18n/package.json ./libs/i18n/package.json
COPY libs/eslint-config/package.json ./libs/eslint-config/package.json

RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store && \
    pnpm install --frozen-lockfile --filter landing...

# ── builder ──────────────────────────────────────────────────────────
FROM ${NODE_IMAGE} AS builder

ARG NODE_OPTIONS=--max-old-space-size=2048
ENV NODE_OPTIONS=$NODE_OPTIONS
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm install -g pnpm@8.15.0

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/landing/node_modules ./apps/landing/node_modules
COPY --from=deps /app/libs/uikit/node_modules ./libs/uikit/node_modules
COPY --from=deps /app/libs/data/node_modules ./libs/data/node_modules
COPY --from=deps /app/libs/utils/node_modules ./libs/utils/node_modules
COPY --from=deps /app/libs/i18n/node_modules ./libs/i18n/node_modules
COPY --from=deps /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml /app/.npmrc ./
COPY --from=deps /app/turbo.json /app/tsconfig.json ./

COPY apps/landing ./apps/landing
COPY libs ./libs

# Repair workspace links after full source is present
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store && \
    pnpm install --frozen-lockfile --filter landing...

# Bake public env at build time (passed from CI / docker-build-*.sh)
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_PANEL_URL
ARG NEXT_PUBLIC_LANDING_URL
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_SENTRY_DSN
ARG NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN
ARG NEXT_PUBLIC_POSTHOG_HOST
ARG NEXT_PUBLIC_APP_VERSION=dev
ARG BUILD_ENV
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_PANEL_URL=$NEXT_PUBLIC_PANEL_URL \
    NEXT_PUBLIC_LANDING_URL=$NEXT_PUBLIC_LANDING_URL \
    NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN \
    NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=$NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN \
    NEXT_PUBLIC_POSTHOG_HOST=$NEXT_PUBLIC_POSTHOG_HOST \
    NEXT_PUBLIC_APP_VERSION=$NEXT_PUBLIC_APP_VERSION \
    NEXT_PUBLIC_APP_ENV=$BUILD_ENV \
    BUILD_ENV=$BUILD_ENV

RUN find /app/libs -name '*.tsbuildinfo' -delete 2>/dev/null || true

RUN pnpm turbo build --filter landing --concurrency=1

# ── runner ───────────────────────────────────────────────────────────
FROM ${NODE_IMAGE} AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# UID/GID match the k8s securityContext (10001).
RUN addgroup --system --gid 10001 nodejs \
  && adduser --system --uid 10001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/apps/landing/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/landing/.next/static ./apps/landing/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/landing/public ./apps/landing/public

# Writable image-optimizer cache (an emptyDir is mounted here in k8s, where the root FS is read-only)
RUN mkdir -p apps/landing/.next/cache \
  && chown nextjs:nodejs apps/landing/.next/cache

USER nextjs

EXPOSE 3000

CMD ["node", "apps/landing/server.js"]