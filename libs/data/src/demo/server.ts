// Stand-in for the backend: a fetch over an in-memory store, used in the browser
// and during server rendering. Writes change the store, so in the browser they
// hold until the page is reloaded.
import schema from './schema.json';
import { decorate, fixed } from './fixed';
import { fake, int, resolve, setContext, uuid, type Node, type Row } from './fake';

type Route = { m: string; p: string; s: Node; re: RegExp };

const ROUTES: Route[] = (schema.routes as unknown as Omit<Route, 're'>[])
  .map((route) => ({ ...route, re: new RegExp(`^${route.p.replace(/:\w+/g, '([^/]+)')}$`) }))
  // A literal segment beats a path parameter: `/kyc/requests/stats` before `/:uuid`.
  .sort((a, b) => a.p.split(':').length - b.p.split(':').length);

const lists = new Map<string, Row[]>();
const objects = new Map<string, any>();
const byId = new Map<string, Row>();

// ----------------------------------------------------------------------

const idOf = (row: Row) => {
  const key = Object.keys(row).find((k) => k.endsWith('_uuid'));
  return key ? row[key] : undefined;
};

const remember = (row: Row) => {
  const id = idOf(row);
  if (id) byId.set(id, row);
  return row;
};

/** The `{ items, total }` family of list responses, or a bare array. */
const listField = (node: Node) => {
  if (node?.a !== undefined) return { field: null, item: node.a };
  const shape = resolve(node);
  const field = ['items', 'files', 'rows'].find((f) => shape?.o?.[f]?.a !== undefined);
  return field ? { field, item: shape.o[field].a } : null;
};

const seedList = (path: string, item: Node, params: string[]) => {
  let rows = lists.get(path);
  if (rows) return rows;

  rows = Array.from({ length: int(18, 42) }, () => fake(item));

  // A list nested under an entity belongs to it: /users/:id/events.
  const parent = byId.get(params[params.length - 1]);
  if (parent) {
    rows = rows.slice(0, int(3, 8));
    const parentKey = Object.keys(parent).find((k) => k.endsWith('_uuid'))!;
    rows.forEach((row) => {
      if (row && parentKey in row) row[parentKey] = parent[parentKey];
    });
  }

  rows.sort((a, b) => String(b?.created_at).localeCompare(String(a?.created_at)));
  rows.forEach((row) => row && typeof row === 'object' && remember(row));
  lists.set(path, rows);
  return rows;
};

const PAGING = new Set(['limit', 'offset', 'skip', 'page', 'page_size', 'sort_by', 'sort_order']);

const matches = (row: Row, key: string, value: unknown) => {
  if (value === undefined || value === null || value === '') return true;
  if (/search|query|^q$/.test(key)) {
    return JSON.stringify(row).toLowerCase().includes(String(value).toLowerCase());
  }
  if (!(key in row)) return true;
  const wanted = Array.isArray(value) ? value : [value];
  return !wanted.length || wanted.some((v) => String(row[key]).includes(String(v)));
};

/** Currency codes a request filters on (`currency_types=BTC&currency_types=ETH`). */
const currencyFilter = (query: Row): string[] => {
  const key = Object.keys(query).find((k) => /^(base_)?currency_types?$|^currencies$|^symbols?$/.test(k));
  if (!key) return [];
  return ([] as string[]).concat(query[key]).flatMap((v) => String(v).split(',')).filter(Boolean).map((v) => v.toUpperCase());
};

/** One generated row per requested currency. */
const rowsFor = (item: Node, codes: string[]) =>
  codes.map((code) => {
    setContext({ currency_type: code, base_currency_type: code });
    const row = fake(item);
    setContext({});
    return row;
  });

const hasCurrency = (item: Node) => {
  const shape = resolve(item);
  return !!shape?.o && ('currency' in shape.o || 'currency_type' in shape.o || 'base_currency_type' in shape.o);
};

const listResponse = (route: Route, path: string, params: string[], query: Row) => {
  const info = listField(route.s)!;
  const codes = currencyFilter(query);
  const source = codes.length && hasCurrency(info.item) ? rowsFor(info.item, codes) : seedList(path, info.item, params);
  const filtered = source.filter((row) =>
    Object.entries(query).every(([key, value]) => PAGING.has(key) || matches(row, key, value))
  );
  // Generated rows rarely carry the exact value a filter asks for; unless the
  // user typed a search, show the list rather than an empty state.
  const searched = Object.keys(query).some((k) => /search|query|^q$/.test(k) && query[k]);
  const rows = filtered.length || searched ? filtered : source;

  const size = Number(query.limit ?? query.page_size ?? rows.length);
  const start = Number(query.offset ?? query.skip ?? ((Number(query.page) || 1) - 1) * size);
  const page = rows.slice(start, start + size);

  if (!info.field) return page;

  const base = fake(route.s) as Row;
  base[info.field] = page;
  ['total', 'total_count'].forEach((key) => {
    if (key in base) base[key] = rows.length;
  });
  if ('page' in base) base.page = Number(query.page) || 1;
  if ('page_size' in base) base.page_size = size;
  return base;
};

/** The single entity at `id`, filled out to the detail shape and kept. */
const entity = (node: Node, id: string, params: string[]) => {
  const shape = resolve(node);
  const row = byId.get(id) ?? {};
  const full = fake(node) as Row;
  Object.keys(full ?? {}).forEach((key) => {
    if (!(key in row)) row[key] = full[key];
  });
  const idKey = Object.keys(shape?.o ?? {}).find((k) => k.endsWith('_uuid'));
  if (idKey && !byId.has(id)) row[idKey] = id;
  byId.set(params[params.length - 1], row);
  return row;
};

// ----------------------------------------------------------------------

const VERBS: Record<string, string[]> = {
  approve: ['APPROVED', 'COMPLETED', 'SUCCESSFUL'],
  reject: ['REJECTED', 'FAILED'],
  cancel: ['CANCELLED', 'CANCELED'],
  activate: ['ACTIVE'],
  deactivate: ['INACTIVE', 'INACTIVATED_BY_ADMIN'],
  publish: ['PUBLISHED', 'ACTIVE'],
  pause: ['PAUSED'],
  resume: ['SCHEDULED', 'SENDING', 'ACTIVE'],
  launch: ['LAUNCHING', 'SCHEDULED'],
  claim: ['CLAIMED', 'IN_PROGRESS'],
  release: ['PENDING', 'QUEUED'],
  complete: ['COMPLETED', 'SUCCESSFUL'],
  'complete-manual': ['COMPLETED', 'SUCCESSFUL'],
  'manual-complete': ['COMPLETED', 'SUCCESSFUL'],
  ignore: ['IGNORED'],
  assign: ['ASSIGNED'],
  refund: ['REFUNDED'],
};

const applyVerb = (row: Row, verb: string) => {
  const key = ['status_type', 'status'].find((k) => k in row);
  const next = VERBS[verb]?.[0];
  if (key && next) row[key] = next;
  if (verb === 'publish') row.is_published = true;
  if (verb === 'restore') row.is_deleted = false;
  if (verb === 'toggle') row.is_active = !row.is_active;
};

const bodyOf = (init: RequestInit): Row => {
  const data = init.body;
  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    return Object.fromEntries([...data].filter(([, v]) => typeof v === 'string'));
  }
  if (typeof data !== 'string') return {};
  try {
    return JSON.parse(data) ?? {};
  } catch {
    return {};
  }
};

const assign = (row: Row, body: Row) => {
  Object.entries(body).forEach(([key, value]) => {
    if (value !== undefined) row[key] = value;
  });
  if ('updated_at' in row) row.updated_at = new Date().toISOString();
};

const write = (route: Route, method: string, path: string, params: string[], body: Row) => {
  const segments = path.split('/');
  const last = segments[segments.length - 1];
  const targetId = [...params].reverse().find((p) => byId.has(p));
  const target = targetId ? byId.get(targetId) : undefined;

  if (method === 'DELETE') {
    const id = params[params.length - 1];
    lists.forEach((rows, key) =>
      lists.set(
        key,
        rows.filter((row) => !row || idOf(row) !== id)
      )
    );
    byId.delete(id);
    return route.s ? fake(route.s) : null;
  }

  // Create: POST on a collection that has a matching list endpoint.
  const collection = ROUTES.find((r) => r.m === 'GET' && r.re.test(path));
  const info = collection && listField(collection.s);
  if (method === 'POST' && info) {
    const row = fake(info.item) as Row;
    assign(row, body);
    const idKey = Object.keys(row).find((k) => k.endsWith('_uuid'));
    if (idKey) row[idKey] = uuid();
    if ('created_at' in row) row.created_at = new Date().toISOString();
    seedList(path, info.item, params).unshift(remember(row));
    return { ...(fake(route.s) ?? {}), ...row };
  }

  if (target) {
    assign(target, body);
    if (params[params.length - 1] !== last) applyVerb(target, last);
  } else if (objects.has(path)) {
    assign(objects.get(path), body);
  }

  const response = route.s ? fake(route.s) : { success: true };
  if (target && response && typeof response === 'object' && !Array.isArray(response)) {
    Object.keys(response).forEach((key) => {
      if (key in target) response[key] = target[key];
    });
  }
  return response;
};

// ----------------------------------------------------------------------

const handle = (method: string, path: string, query: Row, body: Row) => {
  const preset = fixed(method, path, query, body);
  if (preset !== undefined) return preset;

  const route = ROUTES.find((r) => r.m === method && r.re.test(path));
  if (!route) return undefined;
  const params = path.match(route.re)!.slice(1);
  const names = (route.p.match(/:\w+/g) ?? []).map((n) => n.slice(1));
  const ctx: Row = {};
  names.forEach((name, i) => {
    if (/currency_type$/.test(name)) ctx[name] = decodeURIComponent(params[i]).toUpperCase();
  });
  if (ctx.currency_type) ctx.base_currency_type ??= ctx.currency_type;
  setContext(ctx);
  try {
    return decorate(method, path, answer(route, method, path, params, query, body));
  } finally {
    setContext({});
  }
};

const answer = (route: Route, method: string, path: string, params: string[], query: Row, body: Row) => {

  if (method !== 'GET') return write(route, method, path, params, body);
  if (route.s === 'blob' || path.endsWith('.csv') || path.endsWith('/export')) {
    return new Blob(['id,note\n1,demo export\n'], { type: 'text/csv' });
  }

  const isDetail = route.p.split('/').pop()!.startsWith(':');
  if (!isDetail && listField(route.s)) return listResponse(route, path, params, query);
  if (isDetail && !listField(route.s)) return entity(route.s, params[params.length - 1], params);

  const codes = currencyFilter(query);
  const cacheKey = codes.length ? `${path}?${codes.join(',')}` : path;
  if (!objects.has(cacheKey)) {
    const value = route.s ? fake(route.s) : [];
    // Arrays of per-currency rows answer exactly the currencies asked for.
    const shape = resolve(route.s);
    if (codes.length && value && shape?.o) {
      Object.entries(shape.o).forEach(([field, node]: [string, any]) => {
        if (node?.a !== undefined && hasCurrency(node.a)) value[field] = rowsFor(node.a, codes);
      });
    }
    const owner = byId.get(params[params.length - 1]);
    if (owner && value && !Array.isArray(value)) {
      Object.keys(value).forEach((key) => {
        if (key in owner) value[key] = owner[key];
      });
    }
    objects.set(cacheKey, value);
  }
  return objects.get(cacheKey);
};

// ----------------------------------------------------------------------

export async function demoFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const url = new URL(input, 'https://demo.invalid');
  const query: Row = {};
  url.searchParams.forEach((value, key) => {
    query[key] = key in query ? [].concat(query[key], value as any) : value;
  });
  const method = (init.method ?? 'GET').toUpperCase();

  if (typeof window !== 'undefined') {
    await new Promise((done) => {
      setTimeout(done, 150);
    });
  }

  const result = handle(method, url.pathname.replace(/\/$/, ''), query, bodyOf(init));
  if (result === undefined) {
    console.warn(`[demo] no mock for ${method} ${url.pathname}`);
    return new Response(JSON.stringify({ detail: 'Not available in the demo' }), {
      status: 404,
      headers: { 'content-type': 'application/json' },
    });
  }
  if (result instanceof Blob) return new Response(result, { status: 200 });
  return new Response(JSON.stringify(result ?? null), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
}
