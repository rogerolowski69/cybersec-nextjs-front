# 1. Static-first, three build targets

## Context

The first release has only version-controlled content. Static hosting is required, and a standard server must remain possible.

## Decision

Generate every route at build time. `BUILD_TARGET` selects `server`, `export` or `standalone`. Both profiles use trailing slashes so addresses match.

## Consequences

No database or API. Server-only features would break the export and need a new record. Both profiles are tested.
