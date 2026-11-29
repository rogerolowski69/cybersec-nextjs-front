import { fileURLToPath } from "node:url";
import { createCssVariablesTheme } from "shiki";

const local = (file: string) => fileURLToPath(new URL(file, import.meta.url));

// Plain JSON, because Turbopack cannot pass functions to the MDX loader.
const theme = JSON.parse(
  JSON.stringify(
    createCssVariablesTheme({
      name: "forge",
      variablePrefix: "--shiki-",
      fontStyle: true,
    }),
  ),
);

/** Shared by the Next.js build and the compile test. */
export const mdxPlugins = {
  remarkPlugins: ["remark-frontmatter", "remark-gfm", "remark-math"] as string[],
  rehypePlugins: [
    "rehype-slug",
    [
      "rehype-autolink-headings",
      { behavior: "wrap", properties: { className: ["anchor"] } },
    ],
    ["rehype-katex", { output: "mathml", throwOnError: true, strict: true }],
    local("./rehype-focusable-math.mjs"),
    [
      "rehype-pretty-code",
      { theme, keepBackground: false, grid: false, defaultLang: "plaintext" },
    ],
    local("./rehype-token-classes.mjs"),
  ] as (string | [string, Record<string, unknown>])[],
};
