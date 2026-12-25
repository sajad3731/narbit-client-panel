import { defineConfig } from "orval";

/**
 * Strip emoji / symbols from OpenAPI tags so tags-split emits
 * Webpack/Turbopack-safe kebab directories (e.g. "🔐 AUTHENTICATION" → "authentication").
 */
function sanitizeTagName(tag: string): string {
  return tag
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
}

type SpecLike = {
  tags?: Array<{ name: string; [key: string]: unknown }>;
  paths?: Record<
    string,
    | Record<string, { tags?: string[]; [key: string]: unknown } | undefined>
    | undefined
  >;
};

function sanitizeSpecTags(spec: SpecLike): SpecLike {
  const clone = structuredClone(spec) as SpecLike;

  if (Array.isArray(clone.tags)) {
    clone.tags = clone.tags.map((t) => ({
      ...t,
      name: sanitizeTagName(t.name),
    }));
  }

  for (const pathItem of Object.values(clone.paths ?? {})) {
    if (!pathItem || typeof pathItem !== "object") continue;
    for (const op of Object.values(pathItem)) {
      if (!op || typeof op !== "object" || !Array.isArray(op.tags)) continue;
      op.tags = op.tags.map(sanitizeTagName);
    }
  }

  return clone;
}

/**
 * Shared Orval mutator — `customFetch` accepts `CustomFetchOptions`
 * (Next `cache` / `next` on server; stripped on client; per-request `accessToken`).
 * Generated hooks type `request` via `SecondParameter<typeof customFetch>`.
 */
const sharedMutator = {
  path: "./src/custom-fetch.ts",
  name: "customFetch",
} as const;

const sharedFetchOverride = {
  forceSuccessResponse: true,
} as const;

/**
 * Dual generation:
 * - narbitFetchers: plain fetch functions — safe for RSC / server
 * - narbitHooks: React Query hooks — client islands only
 * Both share ./src/generated/model for DTO types.
 */
export default defineConfig({
  narbitFetchers: {
    input: {
      target: "./api.yaml",
      override: {
        transformer: sanitizeSpecTags,
      },
    },
    output: {
      mode: "tags-split",
      target: "./src/generated/fetchers/index.ts",
      schemas: "./src/generated/model",
      client: "fetch",
      httpClient: "fetch",
      baseUrl: "",
      clean: true,
      prettier: true,
      indexFiles: true,
      namingConvention: "kebab-case",
      override: {
        mutator: sharedMutator,
        fetch: sharedFetchOverride,
      },
    },
  },

  narbitHooks: {
    input: {
      target: "./api.yaml",
      override: {
        transformer: sanitizeSpecTags,
      },
    },
    output: {
      mode: "tags-split",
      target: "./src/generated/hooks/index.ts",
      schemas: "./src/generated/model",
      client: "react-query",
      httpClient: "fetch",
      baseUrl: "",
      // Do not wipe fetchers/ or model/ from the first target
      clean: false,
      prettier: true,
      indexFiles: true,
      namingConvention: "kebab-case",
      override: {
        mutator: sharedMutator,
        query: {
          useQuery: true,
          useMutation: true,
          useInfinite: false,
        },
        fetch: sharedFetchOverride,
      },
    },
  },
});
