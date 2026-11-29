import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { nginxHeaders } from "../../src/lib/security/nginx.ts";

const read = (file: string) => readFileSync(`infrastructure/openresty/${file}`, "utf8");

describe("OpenResty header snippets", () => {
  it.each([
    ["security-headers.conf", false],
    ["security-headers-https.conf", true],
  ])("%s matches the shared policy (run pnpm headers)", (file, https) => {
    expect(read(file)).toBe(nginxHeaders({ https }));
  });

  it("sends every header on error responses too", () => {
    const lines = nginxHeaders({ https: true })
      .split("\n")
      .filter((line) => line.startsWith("add_header"));
    expect(lines.length).toBeGreaterThanOrEqual(7);
    for (const line of lines) expect(line).toMatch(/ always;$/);
  });

  it("never nests add_header in a location, which would drop inherited headers", () => {
    for (const file of ["static-server.conf"]) {
      const locations = read(file).match(/^\s*location[^{]*\{[^}]*\}/gm) ?? [];
      expect(locations.length).toBeGreaterThan(0);
      for (const block of locations) expect(block).not.toContain("add_header");
    }
  });
});
