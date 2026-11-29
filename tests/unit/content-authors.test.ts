import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadContent } from "../../src/lib/content/load.ts";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

describe("repository content", () => {
  it("names a real author on every publication, drafts included", () => {
    const documents = loadContent({
      root: path("../../content"),
      publicDir: path("../../public"),
      includeDrafts: true,
    });
    const placeholders = documents
      .filter((document) => document.author === "Site author")
      .map((document) => document.id);
    expect(placeholders).toEqual([]);
  });
});
