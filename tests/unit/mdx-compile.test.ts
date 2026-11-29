import { globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { compile } from "@mdx-js/mdx";
import { describe, expect, it } from "vitest";
import { mdxPlugins } from "../../src/lib/mdx/options.ts";

const require = createRequire(import.meta.url);

// Resolve plugin names exactly as the Turbopack loader does.
async function plugin(entry: string | [string, Record<string, unknown>]) {
  const [name, options] = typeof entry === "string" ? [entry, undefined] : entry;
  const loaded = await import(require.resolve(name));
  return options ? [loaded.default, options] : loaded.default;
}

const files = globSync("content/**/*.mdx").sort();

describe("MDX compilation", () => {
  it("finds the content", () => {
    expect(files.length).toBeGreaterThan(25);
  });

  it.each(files)("compiles %s without inline styles", async (file) => {
    const output = await compile(readFileSync(file, "utf8"), {
      remarkPlugins: await Promise.all(mdxPlugins.remarkPlugins.map(plugin)),
      rehypePlugins: await Promise.all(mdxPlugins.rehypePlugins.map(plugin)),
      tableCellAlignToStyle: false,
    });
    expect(String(output)).not.toMatch(/\bstyle: ?[{"]/);
  });
});
