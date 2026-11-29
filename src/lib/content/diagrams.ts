import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ContentError } from "./load.ts";

export type Diagram = { source: string; width: number; height: number };

/** Written into each rendered SVG so a stale diagram fails the build. */
export const sourceDigest = (source: string): string =>
  createHash("sha256").update(source).digest("hex").slice(0, 16);

export function readDiagrams(
  sourceDir: string,
  outputDir: string,
): Record<string, Diagram> {
  if (!existsSync(sourceDir)) return {};
  const issues: string[] = [];
  const diagrams: Record<string, Diagram> = {};
  for (const file of readdirSync(sourceDir).sort()) {
    if (!file.endsWith(".mmd")) continue;
    const name = file.slice(0, -4);
    const source = readFileSync(join(sourceDir, file), "utf8");
    const output = join(outputDir, `${name}.svg`);
    const svg = existsSync(output) ? readFileSync(output, "utf8") : "";
    const box = /viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/.exec(svg);
    if (!box || !svg.includes(`data-source="${sourceDigest(source)}"`)) {
      issues.push(
        `diagrams/${file}: rendered SVG is missing or stale; run pnpm diagrams`,
      );
      continue;
    }
    diagrams[name] = {
      source,
      width: Math.ceil(Number(box[1])),
      height: Math.ceil(Number(box[2])),
    };
  }
  if (issues.length > 0) throw new ContentError(issues);
  return diagrams;
}
