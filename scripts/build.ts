/**
 * Production build for one of three targets, followed by CSP injection.
 *   server      next start / Vercel
 *   export      static files in out/
 *   standalone  self-contained server for containers
 */
import "./load-env.ts";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  globSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { injectCsp } from "../src/lib/security/csp-hash.ts";

const target = process.argv[2] ?? "server";
if (!["server", "export", "standalone"].includes(target)) {
  console.error(`unknown build target "${target}"`);
  process.exit(1);
}
const env: NodeJS.ProcessEnv = { ...process.env, BUILD_TARGET: target };
delete env.INCLUDE_DRAFTS;

function run(command: string, args: string[]): void {
  const { status } = spawnSync(command, args, { stdio: "inherit", env });
  if (status !== 0) process.exit(status ?? 1);
}

function secure(directory: string): number {
  const pages = globSync("**/*.html", { cwd: directory });
  for (const page of pages) {
    const file = join(directory, page);
    writeFileSync(file, injectCsp(readFileSync(file, "utf8")));
  }
  return pages.length;
}

if (!env.SITE_URL) {
  console.warn(
    "SITE_URL is not set: canonical links will point at http://localhost:3000",
  );
}

rmSync("out", { recursive: true, force: true });
run("node", ["scripts/generate-content.ts"]);
run("node_modules/.bin/next", ["build"]);

const directory = target === "export" ? "out" : ".next/server/app";
const count = secure(directory);
if (count === 0) {
  console.error(`no HTML found in ${directory}; refusing to ship without a policy`);
  process.exit(1);
}
console.log(`csp: secured ${count} pages in ${directory}`);

if (target === "standalone") {
  const root = ".next/standalone";
  if (!existsSync(join(root, "server.js"))) {
    console.error("standalone server.js was not produced");
    process.exit(1);
  }
  cpSync(".next/static", join(root, ".next/static"), { recursive: true });
  cpSync("public", join(root, "public"), { recursive: true });
  console.log(`csp: secured ${secure(join(root, ".next/server/app"))} standalone pages`);
}
