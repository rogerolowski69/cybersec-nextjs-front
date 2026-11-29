/**
 * Budgets for what the static homepage and an article load initially, measured
 * gzip-compressed on the files the built HTML actually references.
 */
import { existsSync, readFileSync } from "node:fs";
import "./scripts/load-env.ts";

function referenced(page, pattern) {
  const file = `out/${page}index.html`;
  if (!existsSync(file)) throw new Error(`${file} is missing; run pnpm build:static`);
  const base = process.env.BASE_PATH ?? "";
  const matches = [...readFileSync(file, "utf8").matchAll(pattern)]
    // Legacy polyfills are skipped by every browser that understands modules.
    .filter(([tag]) => !/nomodule/i.test(tag))
    .map(([, url]) => `out${url.slice(base.length)}`);
  if (matches.length === 0) throw new Error(`no assets matched in ${file}`);
  return [...new Set(matches)];
}

const SCRIPT = /<script\b[^>]*\bsrc="([^"]+\.js)"[^>]*>/g;
const STYLE = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+\.css)"[^>]*>/g;

const budget = (name, page, pattern, limit) => ({
  name,
  path: referenced(page, pattern),
  limit,
  gzip: true,
});

export default [
  budget("Homepage JavaScript", "", SCRIPT, "150 kB"),
  budget("Homepage CSS", "", STYLE, "35 kB"),
  budget("Article JavaScript", "research/evolutionary-kernel-fuzzing/", SCRIPT, "150 kB"),
  budget("Knowledge base JavaScript", "knowledge/", SCRIPT, "150 kB"),
];
