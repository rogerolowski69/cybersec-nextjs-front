/**
 * Lab measurements against the production export with a throttled CPU and
 * network. These guard against regressions; they are not field data.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { type CDPSession, devices, expect, type Page, test } from "@playwright/test";

const require = createRequire(import.meta.url);
// The package only exports its entry points, so locate the browser build beside them.
const WEB_VITALS = join(dirname(require.resolve("web-vitals")), "web-vitals.iife.js");

const PROFILE = {
  latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
  cpuSlowdown: 4,
};

const PAGES = [
  { name: "home", path: "/", interact: "header summary" },
  {
    name: "article",
    path: "/research/evolutionary-kernel-fuzzing/",
    interact: "header summary",
  },
  { name: "knowledge", path: "/knowledge/", interact: "#search button" },
];

type Metrics = Partial<Record<"LCP" | "CLS" | "INP", number>>;

async function throttle(page: Page): Promise<CDPSession> {
  const session = await page.context().newCDPSession(page);
  await session.send("Network.enable");
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  const { cpuSlowdown, ...network } = PROFILE;
  await session.send("Network.emulateNetworkConditions", { offline: false, ...network });
  await session.send("Emulation.setCPUThrottlingRate", { rate: cpuSlowdown });
  return session;
}

test.use({ ...devices["Pixel 7"] });

const results: Record<string, unknown>[] = [];

for (const { name, path, interact } of PAGES) {
  test(`${name} stays within the vitals and transfer budgets`, async ({ page }) => {
    const session = await throttle(page);
    const types = new Map<string, string>();
    const bytes: Record<string, number> = { total: 0 };
    session.on("Network.responseReceived", (e) => types.set(e.requestId, e.type));
    session.on("Network.loadingFinished", (e) => {
      const type = types.get(e.requestId) ?? "Other";
      bytes[type] = (bytes[type] ?? 0) + e.encodedDataLength;
      bytes.total = (bytes.total ?? 0) + e.encodedDataLength;
    });

    // Init scripts run in their own scope, so publish the bundle's global.
    await page.addInitScript({
      content: `${readFileSync(WEB_VITALS, "utf8")}\nwindow.webVitals = webVitals;`,
    });
    await page.addInitScript(() => {
      type Report = (
        callback: (m: { name: string; value: number }) => void,
        o: object,
      ) => void;
      const scope = window as unknown as {
        webVitals: Record<"onLCP" | "onCLS" | "onINP", Report>;
        metrics: Record<string, number>;
      };
      scope.metrics = {};
      for (const report of ["onLCP", "onCLS", "onINP"] as const) {
        scope.webVitals[report](
          (m) => {
            scope.metrics[m.name] = m.value;
          },
          { reportAllChanges: true, durationThreshold: 16 },
        );
      }
    });

    await page.goto(path, { waitUntil: "networkidle" });
    const initial = { ...bytes };
    await page.locator(interact).click();
    const read = () =>
      page.evaluate(() => (window as unknown as { metrics: Metrics }).metrics);
    await expect.poll(async () => (await read()).INP).toBeDefined();
    const metrics = await read();

    results.push({ page: path, ...metrics, transferBytes: initial });

    expect(metrics.LCP, "LCP ms").toBeLessThanOrEqual(2500);
    expect(metrics.CLS ?? 0, "CLS").toBeLessThanOrEqual(0.1);
    expect(metrics.INP, "INP ms").toBeLessThanOrEqual(200);
    expect(initial.Script, "script bytes").toBeLessThanOrEqual(170_000);
    expect(initial.Stylesheet, "stylesheet bytes").toBeLessThanOrEqual(35_000);
    expect(initial.total, "total bytes").toBeLessThanOrEqual(500_000);
  });
}

test.afterAll(() => {
  mkdirSync("reports", { recursive: true });
  writeFileSync(
    "reports/web-vitals.json",
    `${JSON.stringify({ profile: PROFILE, device: "Pixel 7", results }, null, 2)}\n`,
  );
});
