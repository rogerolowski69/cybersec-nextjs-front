# Common tasks. `just` with no argument lists them. Each delegates to pnpm so the
# two entry points cannot drift apart.

default:
    @just --list

# Install exactly what the lockfile says
install:
    pnpm install --frozen-lockfile

# Development server with drafts, on http://localhost:3000
dev:
    pnpm dev

# Standard Next.js production build
build:
    pnpm build

# Serve the standard build
preview:
    pnpm preview

# Static export into out/
export:
    pnpm build:static

# Serve the static export with production headers on :4173
preview-static:
    pnpm preview:static

# Validate content metadata and links
content:
    pnpm content:validate

# Re-render Mermaid sources to SVG
diagrams:
    pnpm diagrams

typecheck:
    pnpm typecheck

lint:
    pnpm lint

format:
    pnpm lint:fix

# Unit tests
test:
    pnpm test

# Everything that needs no browser, plus the export build and budgets
check:
    pnpm check

# Browser tests (build the export first)
e2e:
    pnpm test:e2e

a11y:
    pnpm test:a11y

security:
    pnpm test:security

# Security and behaviour tests against `next start`
test-server: build
    pnpm test:server

# Security and behaviour tests against the standalone server
test-standalone:
    pnpm build:standalone
    SERVER_MODE=standalone pnpm test:server

# Lab Web Vitals and Lighthouse (build the export with SITE_URL=http://127.0.0.1:4173)
perf:
    SITE_URL=http://127.0.0.1:4173 pnpm build:static
    pnpm test:perf
    pnpm lighthouse

# Dependency vulnerability checks (pnpm and OSV)
audit:
    pnpm run audit

# CycloneDX software bills of materials in reports/
sbom:
    pnpm run sbom

# Bundle report (reports/bundle.md) and Turbopack analyzer output
analyze:
    pnpm report:bundle
    pnpm analyze

container-static:
    pnpm container:static

container-standalone:
    pnpm container:standalone

# Build the static image, run it hardened and run the browser suites against it
test-container: container-static
    #!/usr/bin/env bash
    set -euo pipefail
    name=portfolio-test
    trap 'podman rm -f "$name" >/dev/null 2>&1 || true' EXIT
    podman run -d --name "$name" --read-only --tmpfs /tmp:rw,noexec,nosuid,size=16m \
      --cap-drop=all --security-opt=no-new-privileges \
      -p 127.0.0.1:8088:8080 localhost/research-portfolio:static >/dev/null
    curl --silent --fail --retry 20 --retry-all-errors --retry-delay 1 \
      http://127.0.0.1:8088/healthz >/dev/null
    BASE_URL=http://127.0.0.1:8088 pnpm exec playwright test \
      --project=static-desktop --project=static-mobile --project=static-nojs \
      --project=security --project=a11y
