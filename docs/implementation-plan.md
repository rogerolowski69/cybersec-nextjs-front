# Implementation plan

Written 2026-11-28, before application code.

## Phase 0 findings

| Item        | Observed                                                                             |
| ----------- | ------------------------------------------------------------------------------------ |
| Repository  | Empty directory, not previously under git. `git init` was run; nothing is committed. |
| OS          | Ubuntu 26.04.1, 8 cores, 31 GiB RAM                                                  |
| Node / pnpm | 26.13.1 / 12.23.0 (mise)                                                             |
| Containers  | Rootless Podman 5.7.0 (`docker` is an alias)                                         |
| Browsers    | Google Chrome 158; Playwright Chromium cache present                                 |
| Scanners    | trivy, osv-scanner, syft, grype, shellcheck                                          |
| Media       | Blender 5.3.0, ffmpeg 8.0.1                                                          |
| Missing     | host `openresty` (tested in a container instead), hadolint, actionlint               |

## Version-sensitive facts (verified)

Sources: npm registry metadata, and the official docs bundled in `next@16.4.6/dist/docs`.

- Next.js type-checks through the project `tsc` CLI by default (`experimental.useTypeScriptCli`),
  so TypeScript 7 is supported even though it ships no JavaScript compiler API.
- Nonce CSP requires dynamic rendering. SRI is experimental and covers external scripts only.
- Turbopack accepts MDX plugins only as strings with serialisable options.
- Static export has no `headers()`, proxy, ISR, Server Actions or default image optimisation.

## Incompatibilities and substitutions

| Requested               | Problem                                     | Choice                                             |
| ----------------------- | ------------------------------------------- | -------------------------------------------------- |
| ESLint                  | typescript-eslint needs the TS compiler API | Biome (listed as an alternative)                   |
| `@next/bundle-analyzer` | webpack plugin; builds use Turbopack        | `next experimental-analyze` plus a transfer report |
| Nonce CSP               | Forces dynamic rendering                    | Per-page SHA-256 hashes injected after build       |

## Phases

| Phase | Output                                | Verification                    |
| ----- | ------------------------------------- | ------------------------------- |
| 1     | Toolchain, strict TS, Biome           | `pnpm typecheck`, `pnpm lint`   |
| 2     | Semantic tokens, fonts                | production build                |
| 3     | Layout, navigation, static components | e2e navigation                  |
| 4     | Zod content pipeline (tests first)    | Vitest                          |
| 5     | Pages and demonstration content       | route generation tests          |
| 6     | Search, SEO, RSS, relationships       | unit + e2e                      |
| 7     | Deferred loaders, hero media          | e2e deferred-loading tests      |
| 8     | CSP and headers                       | security tests on both profiles |
| 9     | Full automated suite                  | all suites on production builds |
| 10    | Containers, OpenResty, CI             | local Podman builds and probes  |
| 11    | Measurements and fixes                | Lighthouse CI, size budgets     |
| 12    | Reports and documentation             | link and command check          |

Nothing is deployed externally.

## Outcome (2026-11-29)

All phases were carried out. Changes from the plan are recorded in the
[decision records](adr/README.md); measured results are in [reports](reports/).

The statements above describe the project at planning time. Later on 2026-11-29,
at the owner's request, it was committed, pushed to GitHub and deployed to GitHub
Pages.
