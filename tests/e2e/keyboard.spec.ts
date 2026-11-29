import { expect, test } from "@playwright/test";

test("the first tab stop skips to the main content", async ({ page }) => {
  await page.goto("/research/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("keyboard focus is always visible", async ({ page }) => {
  await page.goto("/");
  for (let step = 0; step < 14; step += 1) {
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement as Element);
      return `${style.outlineStyle} ${style.outlineWidth}`;
    });
    expect(outline).toBe("solid 2px");
  }
});

test("search can be opened and used without a pointer", async ({ page }) => {
  await page.goto("/knowledge/");
  const button = page.getByRole("button", { name: "Open search" });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.type("podman");
  await page.keyboard.press("Tab");
  await expect(page.locator("search ol a").first()).toBeFocused();
});
