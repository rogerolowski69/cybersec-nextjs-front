# Architecture

## Build flow

```text
content/*.mdx ──► scripts/generate-content.ts ──► src/generated/content.ts (typed manifest, MDX imports)
content/diagrams ┘        (Zod, link checks)  ├─► public/search-index.json
                                              └─► public/.well-known/security.txt (if configured)
                                                        │
                                                  next build (Turbopack)
                                                        │
                                              inject per-page CSP hashes
                                                        │
                           out/  ·  .next/ (next start, Vercel)  ·  .next/standalone/
```

## Rendering

Every route is generated at build time (`dynamicParams = false`). Dynamic segments
come from the manifest, so drafts never enter a production build: they are absent
from the manifest, the import registry and the search index.

Routes beyond the requested list: `/tags/`, `/tags/[tag]/` and
`/categories/[category]/` give tag and category discovery without JavaScript, and
`/og/[file]` renders Open Graph images at build time.

## Client code

| Component                          | Why it runs in the browser                  | Loaded            |
| ---------------------------------- | ------------------------------------------- | ----------------- |
| `NavLink`                          | current-page state, closing the mobile menu | every page        |
| `MediaPoster`, `ReducedMotion`     | optional video behind a button              | homepage          |
| `InteractionLoader` → search panel | search                                      | on request        |
| `ViewportLoader` → calculator      | one interactive example                     | near the viewport |
| `ClientErrorBoundary`              | contains failures of lazy widgets           | with them         |

`Deferred` is a server component that applies `content-visibility` to long
homepage sections. Without JavaScript, all text, navigation, diagrams, equations
and tables remain; search and the calculator show static alternatives.

## Content pipeline

- `src/lib/content/parse.ts` reads the MDX syntax tree.
- `schema.ts` defines metadata; `load.ts` validates across documents.
- `select.ts` orders (date descending, then slug), filters, relates and links
  neighbours.
- MDX plugins: GFM, math → MathML, heading ids and anchors, Shiki highlighting
  mapped to classes.

## Design system

Semantic tokens are in `src/styles/tokens.css` and mapped into Tailwind in
`globals.css`. UI primitives follow ShadCN conventions (`components.json`,
`cva`, a Radix `Slot`). Raleway 800 is the display face, system sans carries body
text and JetBrains Mono carries technical text.

## Security policy

`src/lib/security/headers.ts` is the single source for the Next.js headers, the
preview server, the OpenResty snippets and the per-page policy. See the
[threat model](threat-model.md).
