import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { COLLECTIONS, type Collection, STATIC_ROUTES } from "../../config/taxonomy.ts";
import { type ParsedSource, parseSource } from "./parse.ts";
import { documentSchema, projectSchema } from "./schema.ts";
import { compareDocuments } from "./select.ts";
import type { ContentDocument } from "./types.ts";

export class ContentError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(`Content validation failed:\n- ${issues.join("\n- ")}`);
    this.name = "ContentError";
    this.issues = issues;
  }
}

export type LoadOptions = {
  root: string;
  publicDir: string;
  includeDrafts: boolean;
};

type Entry = { file: string; document: ContentDocument; parsed: ParsedSource };

const WORDS_PER_MINUTE = 220;

function readEntry(
  options: LoadOptions,
  collection: Collection,
  name: string,
  issues: string[],
): Entry | undefined {
  const file = `${collection}/${name}`;
  let parsed: ParsedSource;
  try {
    parsed = parseSource(readFileSync(join(options.root, collection, name), "utf8"));
  } catch (error) {
    issues.push(`${file}: cannot parse: ${(error as Error).message}`);
    return undefined;
  }
  if (parsed.hasEsm) {
    issues.push(`${file}: import or export statements are not allowed in content`);
  }

  const schema = collection === "projects" ? projectSchema : documentSchema;
  const result = schema.safeParse(parsed.frontmatter ?? {});
  if (!result.success) {
    for (const issue of result.error.issues) {
      const keys = issue.code === "unrecognized_keys" ? issue.keys : [];
      const path = [...issue.path, ...keys].join(".") || "frontmatter";
      issues.push(`${file}: ${path}: ${issue.message}`);
    }
    return undefined;
  }

  const meta = result.data;
  if (meta.slug !== name.replace(/\.mdx$/, "")) {
    issues.push(`${file}: slug "${meta.slug}" must match the file name`);
  }
  if (meta.cover && !existsSync(join(options.publicDir, meta.cover))) {
    issues.push(`${file}: cover: ${meta.cover} does not exist`);
  }

  const wordCount = parsed.text.split(" ").filter(Boolean).length;
  const document: ContentDocument = {
    ...meta,
    id: `${collection}/${meta.slug}`,
    collection,
    href: `/${collection}/${meta.slug}/`,
    updatedAt: meta.updatedAt ?? meta.publishedAt,
    readingMinutes:
      meta.readingMinutes ?? Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE)),
    headings: parsed.headings,
    text: parsed.text,
  };
  return { file, document, parsed };
}

function checkDuplicates(entries: Entry[], issues: string[]): void {
  const seen = new Map<string, string>();
  for (const { file, document } of entries) {
    const first = seen.get(document.slug);
    if (first) {
      issues.push(`${file}: duplicate slug "${document.slug}" (also in ${first})`);
    } else {
      seen.set(document.slug, file);
    }
  }
}

function checkReferences(entries: Entry[], publicDir: string, issues: string[]): void {
  const byHref = new Map(entries.map((entry) => [entry.document.href, entry]));
  const ids = new Set(entries.map((entry) => entry.document.id));
  const routes = new Set<string>(STATIC_ROUTES);
  for (const { document } of entries) {
    routes.add(document.href);
    routes.add(`/categories/${document.category}/`);
    for (const tag of document.tags) routes.add(`/tags/${tag}/`);
  }

  for (const { file, document, parsed } of entries) {
    for (const id of document.related) {
      if (!ids.has(id)) issues.push(`${file}: related: unknown document "${id}"`);
    }
    for (const link of parsed.links) {
      if (/^(https:|mailto:)/.test(link)) continue;
      const fail = (reason: string) => issues.push(`${file}: link "${link}" ${reason}`);

      if (link.startsWith("#")) {
        if (!parsed.anchors.has(link.slice(1))) fail("has no matching heading");
        continue;
      }
      if (!link.startsWith("/") || link.startsWith("//")) {
        fail("must be an https URL or a root-relative path");
        continue;
      }
      const [path = "", anchor] = link.split("#");
      if (existsSync(join(publicDir, path)) && /\.\w+$/.test(path)) continue;
      const normalised = path.endsWith("/") || /\.\w+$/.test(path) ? path : `${path}/`;
      if (!routes.has(normalised)) {
        fail("does not match a published route");
        continue;
      }
      if (anchor && !byHref.get(normalised)?.parsed.anchors.has(anchor)) {
        fail("has no matching heading on the target page");
      }
    }
  }
}

/**
 * Reads, validates and orders every content document. Content is trusted,
 * version-controlled source; this validates correctness, not safety.
 */
export function loadContent(options: LoadOptions): ContentDocument[] {
  const issues: string[] = [];
  const all: Entry[] = [];

  for (const collection of COLLECTIONS) {
    const directory = join(options.root, collection);
    if (!existsSync(directory)) continue;
    for (const name of readdirSync(directory).sort()) {
      if (!name.endsWith(".mdx")) continue;
      const entry = readEntry(options, collection, name, issues);
      if (entry) all.push(entry);
    }
  }

  checkDuplicates(all, issues);
  const included = all.filter((entry) => options.includeDrafts || !entry.document.draft);
  checkReferences(included, options.publicDir, issues);

  if (issues.length > 0) throw new ContentError(issues);
  return included.map((entry) => entry.document).sort(compareDocuments);
}
