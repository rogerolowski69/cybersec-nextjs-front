# 4. TypeScript 7 and Biome

## Context

TypeScript 7.0 is current but has no JavaScript compiler API. Next.js 16.4 type-checks through the CLI. typescript-eslint needs the API.

## Decision

Use TypeScript 7 with Biome for linting and formatting.

## Consequences

One fast tool, no ESLint plugins. Editor features that need the TypeScript plugin API may be limited.
