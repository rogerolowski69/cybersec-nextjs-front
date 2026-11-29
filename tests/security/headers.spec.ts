import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { sitePaths, watchProblems } from "../support";

test("responses carry the security headers", async ({ request }) => {
  for (const path of ["/", "/research/", "/rss.xml", "/search-index.json", "/missing/"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"], path).toContain("object-src 'none'");
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["x-frame-options"], path).toBe("DENY");
    expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"], path).toContain("camera=()");
    expect(headers["x-powered-by"], path).toBeUndefined();
  }
});

test("every page has a hash-only script policy that covers its scripts", async ({
  request,
}) => {
  for (const path of [
    ...(await sitePaths(request)).filter((p) => p.endsWith("/")),
    "/missing/",
  ]) {
    const html = await (await request.get(path)).text();
    const policy = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(
      html,
    )?.[1];
    expect(policy, path).toBeDefined();
    expect(policy, path).not.toContain("unsafe-");
    // No inline styles or inline handlers, so style-src can stay 'self'.
    const markup = html.replace(/<script\b[\s\S]*?<\/script>/g, "");
    expect(markup, path).not.toMatch(/<[a-z][^>]*\sstyle="/i);
    expect(markup, path).not.toMatch(/<style\b/i);
    expect(markup, path).not.toMatch(/<[a-z][^>]*\son[a-z]+="/i);
    for (const [, attributes = "", body = ""] of html.matchAll(
      /<script\b([^>]*)>([\s\S]*?)<\/script>/g,
    )) {
      if (/\ssrc=|application\/ld\+json/.test(` ${attributes}`)) continue;
      const hash = createHash("sha256").update(body).digest("base64");
      expect(policy, path).toContain(`'sha256-${hash}'`);
    }
  }
});

test("the browser blocks injected inline script and eval", async ({ page }) => {
  await page.goto("/");
  const outcome = await page.evaluate(async () => {
    const blocked: string[] = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      blocked.push(e.violatedDirective),
    );
    const script = document.createElement("script");
    script.textContent = "window.__injected = true";
    document.body.append(script);
    const holder = document.createElement("div");
    holder.innerHTML = '<img src="/missing.png" onerror="window.__handler = true">';
    document.body.append(holder);
    await new Promise((resolve) => setTimeout(resolve, 500));
    const scope = window as unknown as Record<string, unknown>;
    return { injected: scope.__injected, handler: scope.__handler, blocked };
  });
  expect(outcome.injected).toBeUndefined();
  expect(outcome.handler).toBeUndefined();
  expect(outcome.blocked.join()).toContain("script-src");
});

test("pages run without policy violations and stay same-origin", async ({
  page,
  request,
  baseURL,
}) => {
  test.setTimeout(180_000);
  const problems = await watchProblems(page);
  const foreign: string[] = [];
  const origin = new URL(baseURL as string).origin;
  page.on("request", (r) => {
    if (!r.url().startsWith(origin) && !r.url().startsWith("data:"))
      foreign.push(r.url());
  });
  for (const path of await sitePaths(request)) {
    await page.goto(path, { waitUntil: "networkidle" });
  }
  expect(problems).toEqual([]);
  expect(foreign).toEqual([]);
});

test("client-side navigation stays within policy", async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto("/");
  for (const [link, url] of [
    ["Read the research", /\/research\/$/],
    [/Evaluating adversarial robustness/, /adversarial-ml-evaluation\/$/],
  ] as const) {
    await page.getByRole("link", { name: link }).first().click();
    await expect(page).toHaveURL(url);
  }
  await expect(page.locator("math").first()).toBeVisible();
  expect(problems).toEqual([]);
});

test("drafts, source maps and secrets are not published", async ({ request }) => {
  for (const path of ["/search-index.json", "/sitemap.xml", "/rss.xml", "/knowledge/"]) {
    const body = await (await request.get(path)).text();
    expect(body, path).not.toContain("DRAFT-SENTINEL");
    expect(body, path).not.toContain("draft-example");
  }
  const home = await (await request.get("/")).text();
  const scripts = [...home.matchAll(/src="([^"]+\.js)"/g)].map((m) => m[1] as string);
  expect(scripts.length).toBeGreaterThan(0);
  for (const script of scripts) {
    expect((await request.get(`${script}.map`)).status(), script).toBe(404);
    expect(await (await request.get(script)).text()).not.toContain(
      "sourceMappingURL=data:",
    );
  }
  for (const path of ["/.env", "/package.json", "/.git/config"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
