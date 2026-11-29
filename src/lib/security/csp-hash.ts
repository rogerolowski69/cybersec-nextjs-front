import { createHash } from "node:crypto";
import { documentPolicy } from "./headers.ts";

const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const EXECUTABLE_TYPES = new Set(["", "module", "importmap", "text/javascript"]);
const MARKER = 'http-equiv="Content-Security-Policy"';

/** CSP hash sources for every inline script a browser would execute. */
export function inlineScriptHashes(html: string): string[] {
  const hashes = new Set<string>();
  for (const [, attributes = "", body = ""] of html.matchAll(SCRIPT)) {
    if (/(?:^|\s)src\s*=/i.test(attributes)) continue;
    const type = /(?:^|\s)type\s*=\s*"([^"]*)"/i.exec(attributes)?.[1] ?? "";
    if (!EXECUTABLE_TYPES.has(type.toLowerCase())) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
  }
  return [...hashes];
}

/**
 * Adds the per-document policy to a built page. This runs on trusted build
 * output only; hashing attacker-influenced HTML would defeat the policy.
 */
export function injectCsp(html: string): string {
  if (html.includes(MARKER)) return html;
  const anchor = /<meta charSet="utf-8"\s*\/>/i.exec(html) ?? /<head[^>]*>/i.exec(html);
  if (!anchor) throw new Error("cannot inject a policy: document has no <head>");
  const at = anchor.index + anchor[0].length;
  const meta = `<meta ${MARKER} content="${documentPolicy(inlineScriptHashes(html))}"/>`;
  return html.slice(0, at) + meta + html.slice(at);
}
