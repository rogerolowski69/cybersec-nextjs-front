import { describe, expect, it } from "vitest";
import { buildSearchIndex, openSearchIndex } from "../../src/features/search/index.ts";
import type { ContentDocument } from "../../src/lib/content/types.ts";

function doc(slug: string, title: string, text: string, tags = ["misc"]) {
  return {
    id: `knowledge/${slug}`,
    collection: "knowledge",
    slug,
    href: `/knowledge/${slug}/`,
    title,
    description: "",
    category: "devsecops",
    tags,
    headings: [],
    text,
    readingMinutes: 1,
  } as unknown as ContentDocument;
}

const search = openSearchIndex(
  buildSearchIndex([
    doc("podman", "Rootless containers", "user namespaces isolate processes"),
    doc("tor", "Onion services", "circuits and rendezvous points", ["tor"]),
    doc("note", "Misc notes", "a passing mention of containers"),
  ]),
);

describe("search", () => {
  it("finds body text", () => {
    expect(search("rendezvous").map((hit) => hit.href)).toEqual(["/knowledge/tor/"]);
  });

  it("ranks a title match above a body mention", () => {
    expect(search("containers").map((hit) => hit.href)).toEqual([
      "/knowledge/podman/",
      "/knowledge/note/",
    ]);
  });

  it("matches prefixes and small typos", () => {
    expect(search("namesp")[0]?.href).toBe("/knowledge/podman/");
    expect(search("rendezvos")[0]?.href).toBe("/knowledge/tor/");
  });

  it("requires every term to match", () => {
    expect(search("onion namespaces")).toEqual([]);
  });

  it("returns nothing for a blank query", () => {
    expect(search("   ")).toEqual([]);
  });

  it("returns display fields without the body", () => {
    const [hit] = search("onion");
    expect(hit).toEqual({
      id: "knowledge/tor",
      href: "/knowledge/tor/",
      title: "Onion services",
      description: "",
      collection: "knowledge",
      readingMinutes: 1,
    });
  });
});
