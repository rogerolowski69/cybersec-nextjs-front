# 9. Supply-chain policy

## Context

New releases carry the most risk, and base images lag behind their distribution's fixes.

## Decision

Exact versions, three-day minimum release age, no dependency lifecycle scripts, override `katex` to a patched release, pin images by digest and apply `apk upgrade` at build.

## Consequences

Some packages trail the newest release. Image builds are not bit-for-bit reproducible.
