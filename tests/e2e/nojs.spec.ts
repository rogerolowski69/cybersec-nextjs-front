import { expect, test } from "@playwright/test";
import { sitePaths } from "../support";

test("the homepage is complete without JavaScript", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("img", { name: /iron anvil/ })).toBeVisible();
  for (const name of [
    "Research domains",
    "Featured research",
    "Featured projects",
    "Latest publications",
  ]) {
    await expect(page.getByRole("heading", { name })).toBeVisible();
  }
  await expect(page.getByRole("img", { name: /Research workflow/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Play animation" })).toHaveCount(0);
});

test("an article keeps text, code, maths, diagrams and tables", async ({ page }) => {
  await page.goto("/research/side-channel-leakage-testing/");
  await expect(
    page.getByRole("heading", { name: "Constant-time comparison" }),
  ).toBeVisible();
  await expect(page.locator("math").first()).toBeVisible();
  await expect(page.locator("pre code").first()).toContainText("struct Moments");
  await expect(page.getByRole("table")).toContainText("Not measured");
  await page.goto("/research/tor-threat-models/");
  await expect(page.getByRole("img", { name: /guard relay/ })).toBeVisible();
});

test("calculator and search degrade to useful content", async ({ page }) => {
  await page.goto("/research/neural-network-architecture-comparison/");
  await expect(page.getByRole("table").last()).toContainText("109,386");
  await page.goto("/knowledge/");
  await expect(page.getByText("needs JavaScript")).toBeVisible();
  await expect(page.getByRole("button", { name: "Open search" })).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /Secure secret management/ }),
  ).toBeVisible();
});

test("navigation works as plain links, including the mobile menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await page.locator("header summary").click();
  await page.locator("header details").getByRole("link", { name: "Writeups" }).click();
  await expect(page).toHaveURL(/\/writeups\/$/);
});

test("every page has a heading and substantial text", async ({ page, request }) => {
  test.setTimeout(120_000);
  for (const path of await sitePaths(request)) {
    await page.goto(path);
    await expect(page.locator("h1"), path).toBeVisible();
    const text = (await page.locator("main").textContent()) ?? "";
    expect(text.length, path).toBeGreaterThan(120);
  }
});
