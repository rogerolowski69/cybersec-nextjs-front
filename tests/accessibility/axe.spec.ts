import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { scrollThrough, sitePaths } from "../support";

async function violations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  return violations.map((violation) => ({
    rule: violation.id,
    page: new URL(page.url()).pathname,
    targets: violation.nodes.slice(0, 3).map((node) => node.target.join(" ")),
  }));
}

for (const [label, viewport] of [
  ["desktop", { width: 1366, height: 900 }],
  ["phone", { width: 360, height: 740 }],
] as const) {
  test(`no axe violations on any page (${label})`, async ({ page, request }) => {
    test.setTimeout(300_000);
    await page.setViewportSize(viewport);
    const found = [];
    for (const path of [...(await sitePaths(request)), "/missing/"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      // Off-screen sections skip rendering; make axe see all of them.
      await page.evaluate(() => {
        for (const element of document.querySelectorAll(".deferred-paint")) {
          element.classList.remove("deferred-paint");
        }
      });
      found.push(...(await violations(page)));
    }
    expect(found).toEqual([]);
  });
}

test("no axe violations in interactive states", async ({ page }) => {
  await page.goto("/knowledge/");
  await page.getByRole("button", { name: "Open search" }).click();
  await page.getByRole("searchbox").fill("tor");
  await expect(page.locator("search ol a").first()).toBeVisible();
  expect(await violations(page)).toEqual([]);

  await page.goto("/research/neural-network-architecture-comparison/");
  await scrollThrough(page);
  await expect(page.getByLabel("Layer widths, input first")).toBeVisible();
  expect(await violations(page)).toEqual([]);

  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await page.locator("header summary").click();
  expect(await violations(page)).toEqual([]);
});
