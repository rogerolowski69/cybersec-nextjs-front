/** Writes reports/bundle.md: gzip sizes of what each kind of page references. */
import "./load-env.ts";
import { globSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const base = process.env.BASE_PATH ?? "";
const gzip = (file: string) => gzipSync(readFileSync(file), { level: 9 }).length;
const kb = (bytes: number) => (bytes / 1000).toFixed(1);

function assets(html: string, pattern: RegExp): string[] {
  return [
    ...new Set(
      [...html.matchAll(pattern)]
        .filter(([tag]) => !/nomodule/i.test(tag))
        .map((match) => `out${(match[1] as string).slice(base.length)}`),
    ),
  ];
}

const PAGES = [
  "",
  "research/",
  "research/evolutionary-kernel-fuzzing/",
  "research/neural-network-architecture-comparison/",
  "knowledge/",
  "contact/",
];

const rows = PAGES.map((page) => {
  const file = `out/${page}index.html`;
  const html = readFileSync(file, "utf8");
  const sum = (pattern: RegExp) =>
    assets(html, pattern).reduce((total, asset) => total + gzip(asset), 0);
  const js = sum(/<script\b[^>]*\bsrc="([^"]+\.js)"[^>]*>/g);
  const css = sum(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+\.css)"[^>]*>/g);
  return `| /${page} | ${kb(gzip(file))} | ${kb(js)} | ${kb(css)} |`;
});

const chunks = globSync("out/_next/static/**/*.js")
  .map((file) => ({ file, raw: statSync(file).size, packed: gzip(file) }))
  .sort((a, b) => b.packed - a.packed)
  .slice(0, 8)
  .map((c) => `| ${c.file.slice(4)} | ${kb(c.raw)} | ${kb(c.packed)} |`);

const report = [
  "## Initial assets per page (gzip, kB)",
  "",
  "| Page | HTML | JavaScript | CSS |",
  "| --- | ---: | ---: | ---: |",
  ...rows,
  "",
  "## Largest JavaScript chunks (kB)",
  "",
  "| Chunk | Raw | Gzip |",
  "| --- | ---: | ---: |",
  ...chunks,
  "",
].join("\n");

mkdirSync("reports", { recursive: true });
writeFileSync("reports/bundle.md", report);
console.log(report);
