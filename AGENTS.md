# Project guidance

Static-first Next.js 16 publication site. Read `README.md` for commands and
`docs/architecture.md` before structural changes.

## Verify

- `pnpm check` (content, lint, types, dead code, unit tests, export, links, size)
- Browser behaviour: `pnpm build:static && pnpm test:e2e && pnpm test:a11y && pnpm test:security`
- Server profiles: `just test-server`, `just test-standalone`
- Containers: `just test-container`

## Rules

- Next.js ships its documentation in `node_modules/next/dist/docs`. Read it
  before using version-sensitive APIs.
- Server components by default. No client-side providers around layouts. Do not
  import `cn`/`tailwind-merge` into client code that every page loads.
- No inline styles, `eval`, unsanitised HTML or third-party requests. The policy
  lives in `src/lib/security/headers.ts`; run `pnpm headers` after changing it.
- `src/generated/` is generated. Scripts run with Node's type stripping, so
  imports reachable from `scripts/` need relative paths with `.ts` extensions.
- Never fabricate research results, vulnerabilities or credentials in content.
- Do not commit, push or deploy unless asked.
