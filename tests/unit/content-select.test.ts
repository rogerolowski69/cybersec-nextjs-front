import { describe, expect, it } from "vitest";
import {
  adjacent,
  byCategory,
  byTag,
  relatedTo,
  tagCounts,
} from "../../src/lib/content/select.ts";
import type { DocumentMeta } from "../../src/lib/content/types.ts";

function doc(slug: string, overrides: Partial<DocumentMeta> = {}): DocumentMeta {
  return {
    id: `research/${slug}`,
    collection: "research",
    slug,
    href: `/research/${slug}/`,
    title: slug,
    description: slug,
    publishedAt: "2026-01-01",
    updatedAt: "2026-01-01",
    author: "a",
    category: "devsecops",
    tags: [],
    status: "demonstration",
    difficulty: "advanced",
    featured: false,
    demonstration: true,
    draft: false,
    technologies: [],
    references: [],
    related: [],
    readingMinutes: 1,
    headings: [],
    ...overrides,
  };
}

describe("selection", () => {
  const a = doc("a", { tags: ["tor", "privacy"] });
  const b = doc("b", { tags: ["tor"], category: "privacy-engineering" });
  const c = doc("c", { tags: ["rust"], category: "software-engineering" });
  const d = doc("d", { tags: ["privacy", "tor"] });
  const all = [a, b, c, d];

  it("filters by tag and category", () => {
    expect(byTag(all, "tor").map((x) => x.slug)).toEqual(["a", "b", "d"]);
    expect(byCategory(all, "devsecops").map((x) => x.slug)).toEqual(["a", "d"]);
  });

  it("counts tags, most used first then alphabetically", () => {
    expect(tagCounts(all)).toEqual([
      ["tor", 3],
      ["privacy", 2],
      ["rust", 1],
    ]);
  });

  it("lists explicit relations first, then by shared tags and category", () => {
    const source = { ...a, related: ["research/c"] };
    expect(relatedTo(source, all).map((x) => x.slug)).toEqual(["c", "d", "b"]);
  });

  it("never relates a document to itself or to unrelated work", () => {
    expect(relatedTo(c, all)).toEqual([]);
  });

  it("finds neighbours within the same collection", () => {
    const lab = doc("lab", { collection: "labs", id: "labs/lab" });
    const list = [a, lab, b, c];
    expect(adjacent(b, list)).toEqual({ previous: c, next: a });
    expect(adjacent(a, list)).toEqual({ previous: b, next: undefined });
  });
});
