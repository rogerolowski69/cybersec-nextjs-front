import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";

/**
 * Loads dotenv files for the scripts that run under plain Node, in the order
 * Next.js uses. A variable that is already set is never overridden.
 */
export function loadEnvFiles(
  root: string,
  mode: "development" | "production",
  env: Record<string, string | undefined> = process.env,
): void {
  const names = [`.env.${mode}.local`, ".env.local", `.env.${mode}`, ".env"];
  for (const name of names) {
    const path = join(root, name);
    if (!existsSync(path)) continue;
    for (const [key, value] of Object.entries(parseEnv(readFileSync(path, "utf8")))) {
      env[key] ??= value;
    }
  }
}
