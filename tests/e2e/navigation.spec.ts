import { expect, test } from "@playwright/test";

const REQUIRED = [
  "/",
  "/about/",
  "/research/",
  "/research/evolutionary-kernel-fuzzing/",
  "/projects/",
  "/projects/research-portfolio/",
  "/labs/",
  "/labs/rootless-podman/",
  "/writeups/",
  "/writeups/ci-cd-security/",
  "/tools/",
  "/knowledge/",
  "/knowledge/secret-management/",
  "/timeline/",
  "/contact/",
  "/security/",
];

for (const path of REQUIRED) {
  test(`${path} renders one heading and canonical metadata`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(`${path}$`),
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /\/og\/[\w-]+\.png$/,
    );
  });
}

test("primary navigation moves between sections", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.locator("header summary").click();
  const nav = page.getByRole("navigation", { name: "Primary" }).filter({ visible: true });
  await nav.getByRole("link", { name: "Labs" }).click();
  await expect(page).toHaveURL(/\/labs\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Research laboratories",
  );
  if (isMobile) {
    // The disclosure closes itself after navigating.
    await expect(page.locator("header details")).not.toHaveAttribute("open");
    await page.locator("header summary").click();
  }
  await expect(nav.getByRole("link", { name: "Labs" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("articles link to contents, neighbours and related work", async ({ page }) => {
  await page.goto("/research/evolutionary-kernel-fuzzing/");
  await page
    .getByRole("navigation", { name: "Table of contents" })
    .getByRole("link", { name: "Fitness" })
    .click();
  await expect(page).toHaveURL(/#fitness$/);
  await expect(page.locator("#fitness")).toBeInViewport();
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText(
    "Research",
  );
  await expect(page.getByRole("navigation", { name: "Previous and next" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Related publications" })).toBeVisible();
});

test("tags and categories filter publications", async ({ page }) => {
  await page.goto("/tags/tor/");
  await expect(page.getByRole("link", { name: /Tor architecture/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /kernel fuzzing/i })).toHaveCount(0);
  await page.goto("/categories/geospatial-intelligence/");
  await expect(page.getByRole("link", { name: /GeoDjango/ })).toBeVisible();
});

test("unknown and draft addresses return 404", async ({ page }) => {
  for (const path of ["/research/nope/", "/knowledge/draft-example/"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  }
});
