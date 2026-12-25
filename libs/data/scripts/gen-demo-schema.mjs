// Builds src/demo/schema.json (route table + response shapes) from api.yaml.
// Run from libs/data: node scripts/gen-demo-schema.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const YAML = require('yaml');

const spec = YAML.parse(fs.readFileSync('api.yaml', 'utf8'));
const schemas = spec.components?.schemas ?? {};
const defs = {};

function walk(s, depth = 0) {
  if (!s || depth > 14) return null;
  if (s.$ref) {
    const name = s.$ref.split('/').pop();
    if (!(name in defs)) {
      defs[name] = null;
      defs[name] = walk(schemas[name], depth + 1);
    }
    return { r: name };
  }
  const variants = s.anyOf ?? s.oneOf;
  if (variants) {
    const parts = variants.filter((v) => v.type !== 'null');
    return parts.length ? walk(parts[0], depth) : null;
  }
  if (s.allOf) {
    if (s.allOf.length === 1) return walk(s.allOf[0], depth);
    const o = {};
    s.allOf.forEach((p) => {
      const n = walk(p, depth + 1);
      const shape = n?.r ? defs[n.r] : n;
      Object.assign(o, shape?.o ?? {});
    });
    return { o };
  }
  if (s.enum) return { e: s.enum.filter((v) => v !== null) };
  if (s.const !== undefined) return { e: [s.const] };
  let type = s.type;
  if (Array.isArray(type)) type = type.find((t) => t !== 'null');
  if (type === 'string') return s.format === 'binary' ? 'blob' : 's';
  if (type === 'integer' || type === 'number') return 'n';
  if (type === 'boolean') return 'b';
  if (type === 'array') return { a: walk(s.items, depth + 1) };
  if (type === 'object' || s.properties) {
    if (s.properties) {
      const o = {};
      for (const [k, v] of Object.entries(s.properties)) o[k] = walk(v, depth + 1);
      return { o };
    }
    return { m: s.additionalProperties ? walk(s.additionalProperties, depth + 1) : null };
  }
  return null;
}

const routes = [];
for (const [path, item] of Object.entries(spec.paths ?? {})) {
  for (const [method, op] of Object.entries(item)) {
    if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue;
    const ok = op.responses?.['200'] ?? op.responses?.['201'] ?? op.responses?.['204'];
    const content = ok?.content ?? {};
    const json = content['application/json']?.schema;
    const blob = !json && Object.keys(content).some((c) => !c.includes('json'));
    routes.push({
      m: method.toUpperCase(),
      p: path.replace(/\{(\w+)\}/g, ':$1'),
      s: json ? walk(json) : blob ? 'blob' : null,
    });
  }
}
fs.mkdirSync('src/demo', { recursive: true });
fs.writeFileSync('src/demo/schema.json', JSON.stringify({ routes, defs }));
console.log(`${routes.length} routes, ${Object.keys(defs).length} types`);
