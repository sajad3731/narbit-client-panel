/**
 * Retype file-upload fields in the generated model as `Blob`.
 *
 * The spec marks uploads OpenAPI 3.1 style:
 *
 *   national_card_image: { type: "string", contentMediaType: "application/octet-stream" }
 *
 * Orval 7.21 has no mapping for that (nor for the 3.0 `format: binary`), so it
 * reads only `type: string` and emits `national_card_image: string`. The
 * generated fetcher, meanwhile, does `formData.append(field, value)` — which
 * wants a Blob, not a string. Callers pass the `File` from an <input>, which is
 * correct at runtime and a type error at compile time:
 *
 *   Type 'File' is not assignable to type 'string'.
 *
 * `Blob` rather than `File`: `FormData.append` accepts either, `File extends
 * Blob`, and a caller with a plain Blob is equally valid.
 *
 * Runs after orval in the `generate` script. The pairs are derived from the
 * spec, so a new upload endpoint is covered without touching this file — but if
 * a rename makes a pair stop matching, this exits non-zero rather than quietly
 * leaving the field as `string`.
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const modelDir = join(root, "src/generated/model");

/** `KYC-kyc_national_card_image` → `KYCKycNationalCardImage` (orval's naming). */
const toTypeName = (schema) =>
  schema
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

const spec = JSON.parse(readFileSync(join(root, "api.yaml"), "utf8"));

const binaryFields = [];
for (const [schema, definition] of Object.entries(
  spec.components?.schemas ?? {}
)) {
  for (const [field, value] of Object.entries(definition?.properties ?? {})) {
    const isBinary =
      value?.contentMediaType === "application/octet-stream" ||
      value?.format === "binary";
    if (isBinary) binaryFields.push({ typeName: toTypeName(schema), field });
  }
}

const files = readdirSync(modelDir).filter((f) => f.endsWith(".ts"));
const unmatched = [];
let patched = 0;

for (const { typeName, field } of binaryFields) {
  const target = files.find((f) =>
    readFileSync(join(modelDir, f), "utf8").includes(
      `export interface ${typeName} {`
    )
  );

  if (!target) {
    unmatched.push(`${typeName}.${field} (no file declares this interface)`);
    continue;
  }

  const path = join(modelDir, target);
  const source = readFileSync(path, "utf8");
  const next = source.replace(`  ${field}: string;`, `  ${field}: Blob;`);

  if (next === source) {
    // Already `Blob`, or the shape changed — only the latter is a problem.
    if (!source.includes(`  ${field}: Blob;`)) {
      unmatched.push(
        `${typeName}.${field} (field not found as \`${field}: string;\`)`
      );
    }
    continue;
  }

  writeFileSync(path, next);
  patched += 1;
  console.log(`patched ${target}: ${field} -> Blob`);
}

if (unmatched.length > 0) {
  console.error(
    `patch-binary-uploads: could not retype ${unmatched.length} upload field(s):\n  ` +
      unmatched.join("\n  ")
  );
  process.exit(1);
}

console.log(
  `patch-binary-uploads: ${patched} field(s) retyped, ${binaryFields.length} found in spec`
);
