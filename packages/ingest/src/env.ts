import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT_ENV = fileURLToPath(new URL("../../../.env.local", import.meta.url));

// Locally, secrets live in the repo-root .env.local; in CI they arrive as real env vars.
if (existsSync(ROOT_ENV)) process.loadEnvFile(ROOT_ENV);

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env var ${name} (set it in .env.local)`);
  return value;
}
