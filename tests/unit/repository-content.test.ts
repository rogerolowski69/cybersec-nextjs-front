import { describe, expect, it } from "vitest";
import { loadContent } from "../../src/lib/content/load.ts";
import { sitemapRoutes } from "../../src/lib/content/routes.ts";

const load = (includeDrafts: boolean) =>
  loadContent({ root: "content", publicDir: "public", includeDrafts });

describe("repository content", () => {
  const published = load(false);

  it("is valid with and without drafts", () => {
    expect(load(true).length).toBeGreaterThan(published.length);
    expect(published.some((d) => d.draft)).toBe(false);
  });

  it("labels demonstration material and claims no completed research", () => {
    for (const document of published) {
      if (document.slug === "research-portfolio") continue;
      expect(document.demonstration, document.id).toBe(true);
      expect(document.status, document.id).not.toBe("complete");
    }
  });

  it("generates one route per document, tag and used category", () => {
    const routes = sitemapRoutes(published);
    expect(new Set(routes).size).toBe(routes.length);
    for (const document of published) expect(routes).toContain(document.href);
    expect(routes).toContain("/tags/tor/");
    expect(routes).toContain("/categories/devsecops/");
    expect(routes).not.toContain("/categories/digital-forensics/");
    expect(routes.join()).not.toContain("draft-example");
  });
});
