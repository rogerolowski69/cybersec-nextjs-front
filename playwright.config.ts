import { defineConfig, devices } from "@playwright/test";

/**
 * Browser suites run against the production static export, served with the same
 * headers as production. Build first: `pnpm build:static`.
 * Set BASE_URL to test another server, such as the OpenResty container.
 */
const external = process.env.BASE_URL;
const baseURL = external ?? "http://127.0.0.1:4173";
const desktop = { ...devices["Desktop Chrome"] };

export default defineConfig({
  testDir: "tests",
  testIgnore: "unit/**",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    {
      name: "static-desktop",
      testMatch: "e2e/*.spec.ts",
      testIgnore: "e2e/nojs.spec.ts",
      use: desktop,
    },
    {
      name: "static-mobile",
      testMatch: "e2e/*.spec.ts",
      testIgnore: "e2e/nojs.spec.ts",
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "static-nojs",
      testMatch: "e2e/nojs.spec.ts",
      use: { ...desktop, javaScriptEnabled: false },
    },
    { name: "a11y", testMatch: "accessibility/*.spec.ts", use: desktop },
    { name: "security", testMatch: "security/*.spec.ts", use: desktop },
    // Timing measurements need a quiet machine, so they never run in parallel.
    {
      name: "performance",
      testMatch: "performance/*.spec.ts",
      use: desktop,
      fullyParallel: false,
      workers: 1,
    },
  ],
  ...(external
    ? {}
    : {
        webServer: {
          command: "node scripts/serve-static.ts",
          url: baseURL,
          reuseExistingServer: !process.env.CI,
        },
      }),
});
