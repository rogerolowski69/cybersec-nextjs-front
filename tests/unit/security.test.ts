import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { injectCsp, inlineScriptHashes } from "../../src/lib/security/csp-hash.ts";
import { headerPolicy, securityHeaders } from "../../src/lib/security/headers.ts";

const sha = (text: string) =>
  `'sha256-${createHash("sha256").update(text).digest("base64")}'`;

const page = (body: string) =>
  `<!DOCTYPE html><html><head><meta charSet="utf-8"/><script src="/a.js"></script></head><body>${body}</body></html>`;

describe("inlineScriptHashes", () => {
  it("hashes executable inline scripts once each", () => {
    const html = page("<script>a()</script><script>b()</script><script>a()</script>");
    expect(inlineScriptHashes(html)).toEqual([sha("a()"), sha("b()")]);
  });

  it("covers module scripts and ignores external and data blocks", () => {
    const html = page(
      '<script type="module">m()</script><script type="application/ld+json">{}</script><script src="/x.js" async=""></script>',
    );
    expect(inlineScriptHashes(html)).toEqual([sha("m()")]);
  });

  it("does not mistake data-src for src", () => {
    expect(inlineScriptHashes(page('<script data-src="x">a()</script>'))).toEqual([
      sha("a()"),
    ]);
  });
});

describe("injectCsp", () => {
  const html = injectCsp(page("<script>a()</script>"));

  it("places the policy before the first script", () => {
    expect(html.indexOf("Content-Security-Policy")).toBeLessThan(html.indexOf("<script"));
  });

  it("allows only the page's own hashes and same-origin files", () => {
    const content = /content="([^"]+)"/.exec(html.slice(html.indexOf("http-equiv")))?.[1];
    expect(content).toContain(`script-src 'self' ${sha("a()")}`);
    expect(content).not.toContain("unsafe-inline");
    expect(content).not.toContain("unsafe-eval");
    expect(content).not.toContain("frame-ancestors");
  });

  it("is idempotent", () => {
    expect(injectCsp(html)).toBe(html);
  });

  it("refuses a document without a head", () => {
    expect(() => injectCsp("<p>x</p>")).toThrow(/head/);
  });
});

describe("response headers", () => {
  it("denies framing and plugins", () => {
    const policy = headerPolicy({ https: false, development: false });
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("style-src 'self';");
    expect(policy).not.toContain("unsafe-eval");
  });

  it("sends HSTS and upgrades only for HTTPS deployments", () => {
    const names = (https: boolean) =>
      securityHeaders({ https, development: false }).map(({ key }) => key);
    expect(names(false)).not.toContain("Strict-Transport-Security");
    expect(names(true)).toContain("Strict-Transport-Security");
    expect(headerPolicy({ https: true, development: false })).toContain(
      "upgrade-insecure-requests",
    );
  });

  it("allows eval only in development", () => {
    expect(headerPolicy({ https: false, development: true })).toContain("unsafe-eval");
  });
});
