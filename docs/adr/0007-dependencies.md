# 7. Dependencies not installed or substituted

## Context

Optional packages are added only when needed.

## Decision

Not installed: Zustand (no shared client state), Motion (no advanced animation), React Hook Form (no forms), Three.js (no 3D scene in the browser), reading-time (a few lines). Radix is used only for `Slot`. `@next/bundle-analyzer` is webpack-only, so `next experimental-analyze` and a size report replace it. Images are pre-sized static files, not `next/image`.

## Consequences

Smaller bundles and attack surface. Add a package together with the feature that needs it.
