import { expect, test } from "@playwright/test";
import { scrollThrough, sitePaths, watchProblems } from "../support";

test("every page loads cleanly and fits a narrow screen", async ({
  page,
  request,
  isMobile,
}) => {
  test.setTimeout(180_000);
  if (isMobile) await page.setViewportSize({ width: 320, height: 700 });
  const problems = await watchProblems(page);
  const overflowing: string[] = [];
  const paths = await sitePaths(request);
  expect(paths.length).toBeGreaterThan(60);

  for (const path of paths) {
    await page.goto(path, { waitUntil: "networkidle" });
    await scrollThrough(page);
    const excess = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    if (excess > 0) overflowing.push(`${path} +${excess}px`);
  }

  expect(overflowing).toEqual([]);
  expect(problems).toEqual([]);
});

test("images on article pages decode, including diagrams", async ({ page }) => {
  for (const path of ["/research/tor-threat-models/", "/projects/research-portfolio/"]) {
    await page.goto(path);
    await scrollThrough(page);
    for (const image of await page.locator("main img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    }
  }
});

test("diagrams stay legible on a phone and deferred sections paint", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/research/tor-threat-models/");
  const diagram = page.getByRole("img", { name: /guard relay/ });
  await diagram.scrollIntoViewIfNeeded();
  const shrink = await diagram.evaluate(
    (img: HTMLImageElement) =>
      img.getBoundingClientRect().width / Number(img.getAttribute("width")),
  );
  expect(shrink).toBeGreaterThanOrEqual(0.99);

  await page.goto("/");
  const latest = page.getByRole("region", { name: "Latest publications" });
  await latest.scrollIntoViewIfNeeded();
  await expect(latest.getByRole("link").nth(1)).toBeInViewport();
});
