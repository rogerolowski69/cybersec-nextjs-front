import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadEnvFiles } from "../../src/lib/env-files.ts";

let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "env-"));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

const file = (name: string, contents: string) =>
  writeFileSync(join(root, name), contents);

describe("loadEnvFiles", () => {
  it("reads .env.local, including quoted values and comments", () => {
    file(".env.local", '# note\nSITE_AUTHOR="A Person"\nSITE_NAME=Lab\n');
    const env: Record<string, string | undefined> = {};
    loadEnvFiles(root, "production", env);
    expect(env).toEqual({ SITE_AUTHOR: "A Person", SITE_NAME: "Lab" });
  });

  it("never overrides a variable that is already set", () => {
    file(".env.local", "SITE_URL=https://file.example\nBASE_PATH=/file\n");
    const env = { SITE_URL: "https://shell.example", BASE_PATH: "" };
    loadEnvFiles(root, "production", env);
    expect(env).toEqual({ SITE_URL: "https://shell.example", BASE_PATH: "" });
  });

  it("follows the Next.js order of precedence", () => {
    file(".env", "A=env\nB=env\nC=env\nD=env\n");
    file(".env.production", "A=mode\nB=mode\nC=mode\n");
    file(".env.local", "A=local\nB=local\n");
    file(".env.production.local", "A=mode-local\n");
    file(".env.development", "D=wrong-mode\n");
    const env: Record<string, string | undefined> = {};
    loadEnvFiles(root, "production", env);
    expect(env).toEqual({ A: "mode-local", B: "local", C: "mode", D: "env" });
  });

  it("does nothing when there are no files", () => {
    const env: Record<string, string | undefined> = {};
    loadEnvFiles(root, "development", env);
    expect(env).toEqual({});
  });
});
