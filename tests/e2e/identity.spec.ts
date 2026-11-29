import { expect, test } from "@playwright/test";

const profile = "https://github.com/rogerolowski69";
const reports = `${profile}/cybersec-nextjs-front/security/advisories`;

test("contact page links the profile and private reporting", async ({ page }) => {
  await page.goto("/contact/");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: profile, exact: true })).toBeVisible();
  await expect(main.getByRole("link", { name: reports, exact: true })).toBeVisible();
  await expect(main.locator('a[href^="mailto:"]')).toHaveCount(0);
});

test("security policy and security.txt name the reporting channel", async ({
  page,
  request,
}) => {
  await page.goto("/security/");
  await expect(
    page.getByRole("link", { name: "private vulnerability report" }),
  ).toHaveAttribute("href", reports);
  const response = await request.get("/.well-known/security.txt");
  expect(response.ok()).toBe(true);
  expect(await response.text()).toContain(`Contact: ${reports}\n`);
});

test("footer states the content licence", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "CC BY 4.0" }),
  ).toHaveAttribute("href", "https://creativecommons.org/licenses/by/4.0/");
});

test("a publication names its author", async ({ page }) => {
  await page.goto("/research/evolutionary-kernel-fuzzing/");
  const main = page.getByRole("main");
  await expect(main.getByText(/rogerolowski69 · Published/)).toBeVisible();
  await expect(main.getByText("Site author")).toHaveCount(0);
});
