# Contributing

## Add a publication

Create `content/<collection>/<slug>.mdx`, where the collection is `research`,
`projects`, `labs`, `writeups` or `knowledge`.

```yaml
---
title: A specific title
slug: same-as-the-file-name
description: One or two sentences, 30 to 240 characters.
publishedAt: "2026-11-28"
updatedAt: "2026-12-02" # optional, not before publishedAt
author: rogerolowski69
category: devsecops # see src/config/taxonomy.ts
tags: [containers, hardening] # 1 to 8
status: planned # concept, planned, in-progress, demonstration, complete, archived
difficulty: intermediate # introductory, intermediate, advanced
demonstration: true # required: say whether this is example material
featured: false
draft: false
cover: /images/example.webp # optional; needs coverAlt
coverAlt: What the image shows
technologies: [Podman]
repositoryUrl: https://example.org/repository
references:
  - title: Source title
    url: https://example.org/paper
related: [labs/rootless-podman]
readingMinutes: 6 # optional; calculated when omitted
---
```

Projects also require `problem`, `architecture` and a list of `objectives`.

`pnpm content:validate` rejects unknown or malformed fields, impossible dates,
duplicate slugs, missing covers, unknown relations, broken internal links and
anchors, links to drafts, non-HTTPS external links, and `import` or `export`
statements.

### Writing rules

- Do not invent results, vulnerabilities, CVE identifiers, credentials or
  publications. Unmeasured values stay empty and render as "Not measured".
- Set `demonstration: true` for example material.
- Every publication states its limitations.
- Content is trusted source code. Never compile MDX supplied by visitors.

### Components

Available in any `.mdx` file without importing:

`Callout`, `Warning`, `SecurityAdvisory`, `EvidenceBlock`, `Limitations`,
`ResponsibleDisclosure`, `ThreatModel`, `CVSSBadge`, `ResearchStatus`,
`TechnologyBadge`, `ArchitectureDiagram`, `MermaidDiagram`, `MathExpression`,
`BenchmarkTable`, `ComparisonTable`, `ExperimentResults`, `ReferenceList`,
`ImageComparison`, `FileTree`, `CollapsibleSection`, `Timeline`, `CodeBlock`,
`TerminalBlock`, `ParameterExplorer`.

Their props are typed in `src/components/mdx/`; the demonstration articles show
each in use except `ReferenceList`, which renders the `references` metadata.

Diagrams: add `content/diagrams/<name>.mmd`, run `pnpm diagrams`, commit the SVG
and use `<MermaidDiagram name="<name>" title="…" description="…" />`. A stale SVG
fails the build.

Inline styles are not allowed anywhere: the Content Security Policy blocks them.

## Changing code

1. Write the failing test first.
2. Keep client components small; anything under `"use client"` ships to readers.
3. Run `pnpm check`, then `pnpm build:static && pnpm test:e2e test:a11y`.
4. Do not weaken a security or accessibility rule to make a check pass. A lint
   suppression needs a written reason on the same line.

Dependencies: pnpm refuses releases younger than three days. Do not add
exclusions to get around it.
