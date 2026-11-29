# 5. MiniSearch for local search

## Context

Search must be local. Pagefind indexes built HTML and runs WebAssembly, which needs `wasm-unsafe-eval`.

## Decision

Build a MiniSearch index from content and load library and index only when the reader opens search.

## Consequences

No policy relaxation. The index is one file that grows with content; split it or revisit Pagefind if it becomes large.
