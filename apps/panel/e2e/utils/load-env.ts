import fs from "node:fs";
import path from "node:path";

/**
 * Load KEY=VALUE lines from a file into process.env.
 * Used for local E2E secrets without adding a dotenv dependency.
 */
export function loadEnvFile(
  filePath: string,
  options: { override?: boolean } = {}
): void {
  if (!fs.existsSync(filePath)) return;

  const override = options.override ?? false;
  const text = fs.readFileSync(filePath, "utf8");
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const eq = line.indexOf("=");
    if (eq <= 0) continue;

    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (override || process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

/** Load panel `.env` then `.env.e2e` (`.env.e2e` overrides). */
export function loadPanelE2eEnv(panelRoot: string): void {
  loadEnvFile(path.join(panelRoot, ".env"));
  loadEnvFile(path.join(panelRoot, ".env.e2e"), { override: true });
}
