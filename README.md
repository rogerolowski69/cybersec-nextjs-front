# Cybersecurity research and engineering portfolio

A static-first publication site for security research, laboratory designs and
engineering case studies. Next.js App Router, React Server Components, strict
TypeScript, MDX content validated at build time, no database, no trackers.

The default brand is "Algorithm Forge"; rename it with `SITE_NAME`.

**Live:** <https://rogerolowski69.github.io/cybersec-nextjs-front/> (GitHub Pages, first
deployed 2026-11-29). The articles are labelled demonstration content and report
no completed research.

## Requirements (Linux)

| Tool                      | Version used               | Needed for                    |
| ------------------------- | -------------------------- | ----------------------------- |
| Node.js                   | 26.13.1 (`.node-version`)  | everything                    |
| pnpm                      | 12.23.0 (`packageManager`) | everything                    |
| Chromium for Playwright   | installed by Playwright    | browser tests, diagrams       |
| Google Chrome or Chromium | 158                        | Lighthouse                    |
| Podman or Docker          | Podman 5.7.0               | containers                    |
| just                      | 1.59.0, optional           | task shortcuts                |
| osv-scanner               | 2.7.1, optional            | second dependency scanner     |
| Blender 5.3, ffmpeg 8     | optional                   | regenerating the hero artwork |

## Install and run

```bash
# Node and pnpm, for example with mise
mise use node@26.13.1 pnpm@12.23.0
# or, with Node already installed
npm install --global pnpm@12.23.0

pnpm install --frozen-lockfile
pnpm exec playwright install chromium   # add --with-deps on a fresh machine
pnpm dev                                # http://localhost:3000, drafts included
```

## Commands

| Task                         | pnpm                                                 | just                                           |
| ---------------------------- | ---------------------------------------------------- | ---------------------------------------------- |
| Development server           | `pnpm dev`                                           | `just dev`                                     |
| Production build / preview   | `pnpm build`, `pnpm preview`                         | `just build`, `just preview`                   |
| Static export / preview      | `pnpm export`, `pnpm preview:static`                 | `just export`, `just preview-static`           |
| Type check                   | `pnpm typecheck`                                     | `just typecheck`                               |
| Lint / format                | `pnpm lint`, `pnpm lint:fix`                         | `just lint`, `just format`                     |
| Content validation           | `pnpm content:validate`                              | `just content`                                 |
| Unit tests                   | `pnpm test`                                          | `just test`                                    |
| All non-browser checks       | `pnpm check`                                         | `just check`                                   |
| End-to-end (build first)     | `pnpm test:e2e`                                      | `just e2e`                                     |
| Accessibility                | `pnpm test:a11y`                                     | `just a11y`                                    |
| Security headers and policy  | `pnpm test:security`                                 | `just security`                                |
| Standard server tests        | `pnpm test:server`                                   | `just test-server`, `just test-standalone`     |
| Performance                  | `pnpm test:perf`, `pnpm lighthouse`                  | `just perf`                                    |
| Dependency audit / SBOM      | `pnpm audit`, `pnpm run sbom`                        | `just audit`, `just sbom`                      |
| Bundle analysis              | `pnpm report:bundle`, `pnpm analyze`                 | `just analyze`                                 |
| Re-render diagrams           | `pnpm diagrams`                                      | `just diagrams`                                |
| Regenerate OpenResty headers | `pnpm headers`                                       |                                                |
| Containers                   | `pnpm container:static`, `pnpm container:standalone` | `just container-static`, `just test-container` |

`pnpm audit` is pnpm's own command; `pnpm run audit` adds osv-scanner.
Performance tests expect a build made with `SITE_URL=http://127.0.0.1:4173`
(`just perf` does this).

## Publish an update

A push to `main` runs CI but does not deploy. Publish by running the
`deploy-pages` workflow from the Actions tab, or:

```bash
gh workflow run deploy-pages.yml
```

If `GITHUB_TOKEN` or `GH_TOKEN` is set, `gh` uses it instead of your saved login.
Changing workflow files needs the `workflow` scope.

## Configuration

Defaults for the author (`rogerolowski69`), GitHub profile and security
reporting page are in `src/config/site.ts`. Override any of them with the
variables in `.env.example`, in `.env.local` locally or in CI. All are
build-time and public. Each publication also names its `author` in frontmatter.

No email address is published. `SITE_CONTACT_EMAIL` and `SITE_SECURITY_EMAIL`
add one.

To run your own copy:

1. Create a public repository, change the profile and repository in
   `src/config/site.ts` and `SECURITY.md`, and enable private vulnerability
   reporting ([SECURITY.md](SECURITY.md)).
2. For GitHub Pages, set the Pages source to GitHub Actions and run
   `deploy-pages`; it supplies `SITE_URL` and `BASE_PATH`. Elsewhere, set
   `SITE_URL`, or canonical links, the sitemap and the feed point at
   `http://localhost:3000`.
3. Replace the About page, timeline (`src/config/timeline.ts`), toolbox and the
   demonstration articles.

## Licence

- Code: [MIT](LICENSE).
- Articles, diagrams and images (`content/`, `public/diagrams/`,
  `public/images/`, `public/videos/`, `assets/`):
  [CC BY 4.0](LICENSE-CONTENT). Credit `rogerolowski69` and link the source.
- Bundled fonts and other dependencies keep their own licences.

## Layout

```text
content/            MDX publications and Mermaid sources
src/app/            routes
src/components/     ui, mdx, sections, layouts, interactive, performance
src/features/       documents (article views), search
src/lib/            content pipeline, security policy, metadata, MDX plugins
src/config/         brand, navigation, taxonomy, page data
src/styles/         design tokens, global and prose styles
scripts/            content generator, build, previews, reports, hero render
tests/              unit, e2e, accessibility, security, performance
infrastructure/     OpenResty and container configuration
docs/               architecture, deployment, threat model, ADRs, reports
```

This differs slightly from the suggested tree: collection features share one
module (`features/documents`) because all five render the same way, and fonts come
from pinned npm packages instead of `public/fonts`.

## Documentation

- [Architecture](docs/architecture.md)
- [Deployment and rollback](docs/deployment.md)
- [Threat model](docs/threat-model.md)
- [Writing content](CONTRIBUTING.md)
- [Decisions](docs/adr/README.md)
- Reports: [security](docs/reports/security-audit.md),
  [dependencies](docs/reports/dependency-audit.md),
  [accessibility](docs/reports/accessibility.md),
  [bundle](docs/reports/bundle-analysis.md),
  [performance](docs/reports/performance.md)
