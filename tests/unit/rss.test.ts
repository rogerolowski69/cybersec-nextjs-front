import { describe, expect, it } from "vitest";
import { buildRss } from "../../src/lib/metadata/rss.ts";

const xml = buildRss({
  title: "Forge & Lab",
  description: "Notes",
  siteUrl: "https://example.test/base",
  items: [
    {
      title: 'A <b> "quoted" title',
      description: "x & y",
      href: "/research/a/",
      publishedAt: "2026-01-10",
      tags: ["tor"],
    },
  ],
});

describe("buildRss", () => {
  it("escapes markup", () => {
    expect(xml).toContain("Forge &amp; Lab");
    expect(xml).toContain("A &lt;b&gt; &quot;quoted&quot; title");
    expect(xml).not.toContain("<b>");
  });

  it("builds absolute links that keep the base path", () => {
    expect(xml).toContain("<link>https://example.test/base/research/a/</link>");
    expect(xml).toContain('href="https://example.test/base/rss.xml"');
  });

  it("formats dates as RFC 822", () => {
    expect(xml).toContain("<pubDate>Sat, 10 Jan 2026 00:00:00 GMT</pubDate>");
  });
});
