# Dependency audit

Date: 2026-11-29.

## Vulnerabilities

`pnpm audit`: no known vulnerabilities. OSV-Scanner over `pnpm-lock.yaml`: no
issues. Run `pnpm run audit`; CI repeats the pnpm audit weekly.

## Software bill of materials

`pnpm run sbom` writes CycloneDX 1.7 to `reports/`:

- `sbom.cdx.json`: 765 components (development and production)
- `sbom.production.cdx.json`: 290 components

## Direct production dependencies

| Package                                                  | Version                        | Use                   |
| -------------------------------------------------------- | ------------------------------ | --------------------- |
| next, @next/mdx                                          | 16.4.6                         | framework, MDX        |
| react, react-dom                                         | 19.3.1                         | rendering             |
| @mdx-js/loader                                           | 3.1.1                          | MDX compile           |
| remark-gfm / remark-frontmatter / remark-math            | 4.0.1 / 5.0.0 / 6.0.0          | Markdown              |
| rehype-slug / autolink-headings / katex / pretty-code    | 6.0.0 / 7.1.0 / 7.0.1 / 0.14.6 | HTML processing       |
| shiki                                                    | 4.6.0                          | highlighting at build |
| zod                                                      | 4.6.7                          | metadata validation   |
| minisearch                                               | 7.2.0                          | search                |
| radix-ui, class-variance-authority, clsx, tailwind-merge | 1.8.1, 0.7.1, 2.1.1, 3.7.1     | UI primitives         |
| lucide-react                                             | 1.80.0                         | icons                 |
| @fontsource/raleway, @fontsource/jetbrains-mono          | 5.3.0                          | self-hosted fonts     |

Main development tools: TypeScript 7.0.2, Tailwind CSS 4.3.5, Biome 2.6.8, Vite
8.3.8, Vitest 5.1.1, Playwright 1.65.1, axe 4.13.0, Lighthouse CI 0.16.1, Knip
6.48.0, Size Limit 14.3.0, Mermaid 12.2.0, sharp 0.35.5.

Transitive override: `katex` 0.19.1 (GHSA-238p-pmpm-9mq7), outside the range its
two dependants declare; MDX compile tests and builds pass with it.

## Behind the newest release

The three-day release-age policy kept several packages one or more releases
behind at install time (for example lucide-react, Biome, Vitest, Mermaid and
sharp).

## Automated updates

Dependabot is configured for npm, GitHub Actions and the container base images.
On its first run (2026-11-29) the Actions and Docker jobs succeeded. **The npm
job failed** with `ERR_PNPM_UNSUPPORTED_ENGINE`: Dependabot ran Node 24.22.3,
while `package.json` requires Node 26 or later and `engineStrict` enforces it. So
no npm update pull requests will arrive until that is changed. `pnpm audit` still
runs weekly in CI.

## Maintenance notes

`glob` 7.2.3, `inflight` and `rimraf` 3.0.2 are deprecated and arrive only
through `@lhci/cli`, a development tool.

## Licences (production tree, as reported by pnpm)

MIT 265, Apache-2.0 7, ISC 7, OFL-1.1 2 (fonts), BSD-3-Clause 2, BSD-2-Clause 1,
0BSD 1, CC-BY-4.0 1 (`caniuse-lite`), LGPL-3.0-or-later 1
(`@img/sharp-libvips`, pulled in by Next.js and present in the standalone image).
This is an inventory, not legal review.
