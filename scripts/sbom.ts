/** Writes CycloneDX SBOMs: everything locked, and production dependencies only. */
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";

mkdirSync("reports", { recursive: true });
for (const [file, extra] of [
  ["reports/sbom.cdx.json", []],
  ["reports/sbom.production.cdx.json", ["--prod"]],
] as const) {
  const { status } = spawnSync(
    "pnpm",
    ["sbom", "--sbom-format", "cyclonedx", "--out", file, ...extra],
    { stdio: "inherit" },
  );
  if (status !== 0) process.exit(status ?? 1);
}
