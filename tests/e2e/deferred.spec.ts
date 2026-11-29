import { expect, test } from "@playwright/test";

test("the hero image is eager and the video waits for a click", async ({ page }) => {
  const media: string[] = [];
  page.on("request", (request) => {
    if (/\.(mp4|webm)$/.test(request.url())) media.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/", { waitUntil: "networkidle" });

  const hero = page.getByRole("img", { name: /iron anvil/ });
  await expect(hero).not.toHaveAttribute("loading", "lazy");
  await expect(hero).toHaveAttribute("fetchpriority", "high");
  expect(await hero.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(
    /\.avif$/,
  );
  expect(media).toEqual([]);

  await page.getByRole("button", { name: "Play animation" }).click();
  await expect
    .poll(() => page.locator("video").evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Stop animation" }).click();
  await expect(page.locator("video")).toHaveCount(0);
});

test("reduced motion removes the video control", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("img", { name: /iron anvil/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Play animation" })).toHaveCount(0);
});

test("the calculator loads when scrolled to and computes", async ({ page }) => {
  await page.goto("/research/neural-network-architecture-comparison/");
  const field = page.getByLabel("Layer widths, input first");
  await expect(field).toHaveCount(0);
  await page
    .getByRole("heading", { name: "Sizing a dense network" })
    .scrollIntoViewIfNeeded();
  await field.fill("4,8,2");
  // (4 + 1) * 8 + (8 + 1) * 2
  await expect(page.locator("output")).toContainText("58 trainable parameters");
  await field.fill("4");
  await expect(field).toHaveAttribute("aria-invalid", "true");
});
