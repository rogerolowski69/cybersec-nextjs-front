import GithubSlugger from "github-slugger";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { parse as parseYaml } from "yaml";

export type Heading = { depth: 2 | 3; id: string; text: string };

export type ParsedSource = {
  frontmatter: unknown;
  headings: Heading[];
  /** Every heading id on the page, including levels omitted from the contents list. */
  anchors: Set<string>;
  links: string[];
  text: string;
  hasEsm: boolean;
};

type Node = {
  type: string;
  value?: unknown;
  url?: string;
  depth?: number;
  name?: string | null;
  attributes?: { type: string; name?: string; value?: unknown }[];
  children?: Node[];
};

const processor = unified()
  .use(remarkParse)
  .use(remarkFrontmatter, ["yaml"])
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkMdx);

const TEXT_NODES = new Set(["text", "inlineCode", "code"]);

function textOf(node: Node): string {
  if (TEXT_NODES.has(node.type) && typeof node.value === "string") return node.value;
  return (node.children ?? []).map(textOf).join("");
}

export function parseSource(source: string): ParsedSource {
  const tree = processor.parse(source) as unknown as Node;
  const slugger = new GithubSlugger();
  const parsed: ParsedSource = {
    frontmatter: undefined,
    headings: [],
    anchors: new Set(),
    links: [],
    text: "",
    hasEsm: false,
  };
  const words: string[] = [];

  const visit = (node: Node): void => {
    if (node.type === "yaml" && typeof node.value === "string") {
      parsed.frontmatter = parseYaml(node.value);
      return;
    }
    if (node.type === "mdxjsEsm") {
      parsed.hasEsm = true;
      return;
    }
    if (node.type === "heading" && node.depth) {
      const text = textOf(node);
      const id = slugger.slug(text);
      parsed.anchors.add(id);
      if (node.depth === 2 || node.depth === 3) {
        parsed.headings.push({ depth: node.depth, id, text });
      }
    }
    if ((node.type === "link" || node.type === "definition") && node.url) {
      parsed.links.push(node.url);
    }
    for (const attribute of node.attributes ?? []) {
      if (attribute.name === "href" && typeof attribute.value === "string") {
        parsed.links.push(attribute.value);
      }
    }
    if (TEXT_NODES.has(node.type) && typeof node.value === "string") {
      words.push(node.value);
    }
    for (const child of node.children ?? []) visit(child);
  };

  visit(tree);
  parsed.text = words.join(" ").replace(/\s+/g, " ").trim();
  return parsed;
}
