/** Import first: configuration modules read process.env when they are loaded. */
import { fileURLToPath } from "node:url";
import { loadEnvFiles } from "../src/lib/env-files.ts";

loadEnvFiles(
  fileURLToPath(new URL("..", import.meta.url)),
  process.env.NODE_ENV === "development" ? "development" : "production",
);
