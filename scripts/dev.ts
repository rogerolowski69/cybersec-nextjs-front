/** Next.js dev server that regenerates content (drafts included) on change. */
import { spawn, spawnSync } from "node:child_process";
import { watch } from "node:fs";

const env = { ...process.env, INCLUDE_DRAFTS: "1" };
const generate = () =>
  spawnSync("node", ["scripts/generate-content.ts"], {
    stdio: "inherit",
    env: { ...env, NODE_ENV: "development" },
  }).status;

if (generate() !== 0) process.exit(1);

let pending: NodeJS.Timeout | undefined;
watch("content", { recursive: true }, () => {
  clearTimeout(pending);
  // A validation failure is printed and the last good manifest stays in place.
  pending = setTimeout(generate, 150);
});

const next = spawn("node_modules/.bin/next", ["dev", ...process.argv.slice(2)], {
  stdio: "inherit",
  env,
});
next.on("exit", (code) => process.exit(code ?? 0));
