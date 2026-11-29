import { defineConfig, devices } from "@playwright/test";

/**
 * The same security and behaviour checks against the standard Next.js server.
 * Build first: `pnpm build` (next start) or `pnpm build:standalone`.
 */
const port = 4180;
const baseURL = process.env.BASE_URL ?? `http://127.0.0.1:${port}`;
const command =
  process.env.SERVER_MODE === "standalone"
    ? `PORT=${port} HOSTNAME=127.0.0.1 node .next/standalone/server.js`
    : `node_modules/.bin/next start --port ${port} --hostname 127.0.0.1`;

export default defineConfig({
  testDir: "tests",
  testMatch: ["security/*.spec.ts", "e2e/navigation.spec.ts", "e2e/search.spec.ts"],
  fullyParallel: true,
  reporter: "list",
  use: { baseURL, ...devices["Desktop Chrome"] },
  ...(process.env.BASE_URL
    ? {}
    : { webServer: { command, url: baseURL, reuseExistingServer: false } }),
});
