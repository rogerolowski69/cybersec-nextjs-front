/**
 * Build integrity for the export: every internal link, asset reference and anchor
 * resolves, and nothing that must stay private was emitted.
 */
import "./load-env.ts";
import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = "out";
const base = process.env.BASE_PATH ?? "";
const pages = globSync("**/*.html", { cwd: root });
const cache = new Map<string, string>();
const read = (file: string) => {
  const cached = cache.get(file) ?? readFileSync(file, "utf8");
  cache.set(file, cached);
  return cached;
};
const markup = (file: string) =>
  read(file).replace(/<script\b[\s\S]*?<\/script>/g, (s) =>
    s.slice(0, s.indexOf(">") + 1),
  );

const problems: string[] = [];
let checked = 0;

for (const page of pages) {
  const html = markup(join(root, page));
  const urls = [
    ...[...html.matchAll(/\s(?:href|src|poster)="([^"]*)"/g)].map((m) => m[1] as string),
    ...[...html.matchAll(/\ssrc[sS]et="([^"]*)"/g)].flatMap((m) =>
      (m[1] as string).split(",").map((part) => part.trim().split(/\s+/)[0] as string),
    ),
  ];
  for (const url of urls) {
    if (!url.startsWith("/") && !url.startsWith("#")) continue;
    checked += 1;
    const [path = "", anchor] = url.split("#");
    let target = join(root, page);
    if (path) {
      if (base && !path.startsWith(`${base}/`)) {
        problems.push(`${page}: ${url} ignores the base path`);
        continue;
      }
      const clean = decodeURIComponent(
        (path.slice(base.length).split("?")[0] ?? "") || "/",
      );
      target = join(root, clean);
      if (existsSync(target) && statSync(target).isDirectory()) {
        target = join(target, "index.html");
      }
      if (!existsSync(target)) {
        problems.push(`${page}: ${url} does not exist`);
        continue;
      }
    }
    if (anchor && !read(target).includes(`id="${anchor}"`)) {
      problems.push(`${page}: ${url} has no matching id`);
    }
  }
}

// Drafts, source maps and environment files must never be published.
const drafts = globSync("content/*/*.mdx").filter((file) =>
  /^draft: true$/m.test(readFileSync(file, "utf8")),
);
const emitted = globSync("**/*", {
  cwd: root,
  exclude: (name) => name === "node_modules",
});
for (const file of emitted) {
  if (/\.map$|(^|\/)\.env/.test(file)) problems.push(`${file}: must not be published`);
  const path = join(root, file);
  if (!/\.(html|js|json|txt|xml)$/.test(file) || !statSync(path).isFile()) continue;
  const contents = read(path);
  for (const draft of drafts) {
    const slug = draft.replace(/^.*\/|\.mdx$/g, "");
    if (contents.includes(slug)) problems.push(`${file}: mentions the draft "${slug}"`);
  }
}

console.log(
  `export: checked ${checked} references on ${pages.length} pages and ` +
    `${emitted.length} files against ${drafts.length} draft(s)`,
);
if (problems.length > 0 || checked === 0) {
  console.error(problems.join("\n") || "nothing was checked");
  process.exit(1);
}
