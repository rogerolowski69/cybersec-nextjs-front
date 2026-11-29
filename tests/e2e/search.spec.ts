import { expect, test } from "@playwright/test";

test("search downloads only on request and finds body text", async ({ page }) => {
  const requested: string[] = [];
  page.on("request", (request) => requested.push(new URL(request.url()).pathname));
  await page.goto("/knowledge/", { waitUntil: "networkidle" });
  expect(requested.filter((path) => path.endsWith("search-index.json"))).toEqual([]);

  await page.getByRole("button", { name: "Open search" }).click();
  const field = page.getByRole("searchbox", { name: "Search publications" });
  await expect(field).toBeFocused();
  await field.fill("rendezvous");
  const results = page.locator("search ol");
  await expect(results.getByRole("link", { name: /Tor architecture/ })).toBeVisible();
  await results.getByRole("link", { name: /Tor architecture/ }).click();
  await expect(page).toHaveURL(/\/research\/tor-threat-models\/$/);
});

test("search says when nothing matches and never returns drafts", async ({ page }) => {
  await page.goto("/knowledge/");
  await page.getByRole("button", { name: "Open search" }).click();
  const field = page.getByRole("searchbox");
  await field.fill("zzzqqq");
  await expect(page.getByRole("status")).toHaveText("0 results");
  await field.fill("DRAFT-SENTINEL");
  await expect(page.getByRole("status")).toHaveText("0 results");
});

test("search reports a failed index download", async ({ page }) => {
  await page.route("**/search-index.json", (route) => route.abort());
  await page.goto("/knowledge/");
  await page.getByRole("button", { name: "Open search" }).click();
  await expect(page.getByRole("status")).toContainText("could not be loaded");
});
