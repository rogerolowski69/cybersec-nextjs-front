# 3. MDX with a generated manifest

## Context

Turbopack accepts MDX plugins only by name. A dynamic import over a directory would also compile drafts.

## Decision

A generator validates frontmatter with Zod, checks links, and writes a manifest with explicit imports of published files only.

## Consequences

Drafts cannot leak into production. Adding a file needs regeneration, which `pnpm dev` does on change.
