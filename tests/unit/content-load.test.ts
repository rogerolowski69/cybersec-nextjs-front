import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ContentError, loadContent } from "../../src/lib/content/load.ts";

let root: string;
let publicDir: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "content-"));
  publicDir = mkdtempSync(join(tmpdir(), "public-"));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  rmSync(publicDir, { recursive: true, force: true });
});

type Overrides = Record<string, unknown>;

function frontmatter(slug: string, overrides: Overrides = {}): Overrides {
  return {
    title: `Title ${slug}`,
    slug,
    description: "A sufficiently descriptive summary of the document.",
    publishedAt: "2026-01-10",
    author: "Site author",
    category: "devsecops",
    tags: ["containers"],
    status: "demonstration",
    difficulty: "intermediate",
    demonstration: true,
    ...overrides,
  };
}

function write(
  collection: string,
  file: string,
  data: Overrides,
  body = "## Overview\n\nBody text.\n",
): void {
  const dir = join(root, collection);
  mkdirSync(dir, { recursive: true });
  const yaml = Object.entries(data)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join("\n");
  writeFileSync(join(dir, `${file}.mdx`), `---\n${yaml}\n---\n\n${body}`);
}

const load = (includeDrafts = false) => loadContent({ root, publicDir, includeDrafts });

function errorsFrom(run: () => unknown): string {
  try {
    run();
  } catch (error) {
    if (error instanceof ContentError) return error.issues.join("\n");
    throw error;
  }
  throw new Error("expected a ContentError");
}

describe("loadContent", () => {
  it("returns validated documents with derived fields", () => {
    write(
      "research",
      "alpha",
      frontmatter("alpha"),
      `## First section\n\n${"word ".repeat(500)}\n\n### Detail\n\nMore.\n`,
    );
    const [doc] = load();
    expect(doc?.id).toBe("research/alpha");
    expect(doc?.href).toBe("/research/alpha/");
    expect(doc?.updatedAt).toBe("2026-01-10");
    expect(doc?.readingMinutes).toBe(3);
    expect(doc?.headings).toEqual([
      { depth: 2, id: "first-section", text: "First section" },
      { depth: 3, id: "detail", text: "Detail" },
    ]);
    expect(doc?.text).toContain("More.");
  });

  it("orders by publication date descending, then slug", () => {
    write("research", "b-old", frontmatter("b-old", { publishedAt: "2025-01-01" }));
    write("labs", "z-new", frontmatter("z-new", { publishedAt: "2026-05-01" }));
    write("labs", "a-new", frontmatter("a-new", { publishedAt: "2026-05-01" }));
    expect(load().map((doc) => doc.slug)).toEqual(["a-new", "z-new", "b-old"]);
  });

  it("excludes drafts unless they are requested", () => {
    write("knowledge", "live", frontmatter("live"));
    write("knowledge", "wip", frontmatter("wip", { draft: true }));
    expect(load().map((doc) => doc.slug)).toEqual(["live"]);
    expect(load(true)).toHaveLength(2);
  });

  it.each([
    ["a missing title", { title: undefined }, "title"],
    ["an unknown category", { category: "astrology" }, "category"],
    ["an unknown key", { colour: "red" }, "colour"],
    ["an impossible date", { publishedAt: "2026-02-30" }, "publishedAt"],
    ["a non ISO date", { publishedAt: "10/01/2026" }, "publishedAt"],
    ["an update before publication", { updatedAt: "2025-12-31" }, "updatedAt"],
    [
      "a non https repository",
      { repositoryUrl: "http://example.org/r" },
      "repositoryUrl",
    ],
    ["a missing demonstration flag", { demonstration: undefined }, "demonstration"],
    ["a cover without alt text", { cover: "/images/c.avif" }, "coverAlt"],
  ])("rejects %s", (_label, override, field) => {
    write("research", "bad", frontmatter("bad", override));
    const message = errorsFrom(load);
    expect(message).toContain("research/bad.mdx");
    expect(message).toContain(field);
  });

  it("rejects a cover image that does not exist", () => {
    write(
      "research",
      "c",
      frontmatter("c", { cover: "/images/none.avif", coverAlt: "A cover image" }),
    );
    expect(errorsFrom(load)).toContain("/images/none.avif");
  });

  it("rejects duplicate slugs across collections", () => {
    write("research", "same", frontmatter("same"));
    write("labs", "same", frontmatter("same"));
    expect(errorsFrom(load)).toContain('duplicate slug "same"');
  });

  it("rejects a slug that differs from its file name", () => {
    write("research", "file-name", frontmatter("other-name"));
    expect(errorsFrom(load)).toContain("must match the file name");
  });

  it("requires project fields for projects", () => {
    write("projects", "p", frontmatter("p"));
    expect(errorsFrom(load)).toContain("problem");
  });

  it.each([
    ["a missing page", "[x](/research/nope/)"],
    ["a missing anchor", "[x](#nope)"],
    ["a missing anchor on another page", "[x](/labs/target/#nope)"],
    ["a relative link", "[x](../labs/target)"],
    ["an insecure external link", "[x](http://example.org)"],
    ["a broken JSX href", '<a href="/nowhere/">x</a>'],
    ["a link to a draft", "[x](/labs/hidden/)"],
  ])("rejects %s", (_label, body) => {
    write("labs", "target", frontmatter("target"));
    write("labs", "hidden", frontmatter("hidden", { draft: true }));
    write("research", "src", frontmatter("src"), body);
    expect(errorsFrom(load)).toContain("research/src.mdx");
  });

  it("accepts valid internal links", () => {
    write("labs", "target", frontmatter("target"), "## Setup steps\n\nx\n");
    write(
      "research",
      "src",
      frontmatter("src"),
      "## Here\n\n[a](/labs/target/#setup-steps) [b](#here) [c](/about/) [d](https://example.org) [e](/tags/containers/)\n",
    );
    expect(() => load()).not.toThrow();
  });

  it("rejects unknown related references", () => {
    write("research", "r", frontmatter("r", { related: ["labs/missing"] }));
    expect(errorsFrom(load)).toContain("labs/missing");
  });

  it("rejects import and export statements in content", () => {
    write("research", "esm", frontmatter("esm"), 'import X from "y"\n\ntext\n');
    expect(errorsFrom(load)).toContain("import or export");
  });
});
