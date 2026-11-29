# Threat model

Scope: the site, its build and its example hosting. Date: 2026-11-29.

## System and trust boundaries

```text
author ──► repository ──► CI build ──► artefact ──► host or CDN ──► visitor
             │                ▲
             └── dependencies ┘   (npm registry, base images, CI actions)
```

There is no database, authentication, form submission, upload or server-side use
of visitor input. The only stored data are the optional access logs of the host.

## Assets

Integrity of published content and scripts; the build and publishing
credentials; the owner's reputation (accurate claims); visitor privacy.

## Threats and treatment

| #   | Threat                               | Treatment                                                                                                                               | Residual risk                                                                                                    |
| --- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1   | Injected script runs on a page (XSS) | No user input or unsanitised HTML; per-page hash policy; no inline styles; browser test proves injected script and handlers are blocked | A compromised build can hash its own malicious script                                                            |
| 2   | Page without the per-page policy     | Build fails if no HTML is found; tests require the policy on every sitemap page and on 404s                                             | `_global-error` or a future dynamic route falls back to the header policy, which allows inline scripts           |
| 3   | Clickjacking                         | `frame-ancestors 'none'`, `X-Frame-Options`                                                                                             | Not available on GitHub Pages                                                                                    |
| 4   | Malicious or vulnerable dependency   | Lockfile, exact versions, three-day release delay, no lifecycle scripts, audits, SBOM                                                   | A trusted maintainer publishing malicious code that passes the delay; npm update proposals are currently failing |
| 5   | Compromised CI action or token       | Actions pinned to commits, `contents: read`, no credential persistence, manual deploy job                                               | Compromise of GitHub or of a maintainer account; `main` has no branch protection                                 |
| 6   | Vulnerable base image                | Digest pins, `apk upgrade`, scans                                                                                                       | Open findings listed in the security audit                                                                       |
| 7   | Secret or draft published            | No secrets used; drafts excluded at generation; export scan for drafts, maps and `.env`                                                 | A secret typed into content: review before merge                                                                 |
| 8   | Malicious content submission         | MDX is code: only reviewed, trusted commits are compiled; `import`/`export` rejected                                                    | MDX expressions still execute at build time, so review outside contributions as code                             |
| 9   | Visitor tracking                     | No third-party requests (tested), self-hosted fonts and media                                                                           | Host or CDN logging is outside this code                                                                         |
| 10  | Availability                         | Static files, small payloads, GET/HEAD only; proxy example rate limits                                                                  | Volumetric denial of service needs the provider or a CDN                                                         |
| 11  | Misleading claims                    | Required `demonstration` flag, visible labels, "Not measured" defaults, tests                                                           | Judgement of the author                                                                                          |
| 12  | Domain or TLS takeover               | HSTS on HTTPS                                                                                                                           | Registrar and DNS account security are the owner's                                                               |

## Content Security Policy

Two policies apply to built pages, and a browser enforces both.

- **Per page (`<meta>`):** `script-src 'self'` plus the SHA-256 of each inline
  script on that page. No `unsafe-inline`, no `unsafe-eval`.
- **Response header:** one policy for all responses. It has to include
  `script-src 'unsafe-inline'`, because it cannot list per-page hashes. It adds
  `frame-ancestors`, which `<meta>` cannot express.

Review of `unsafe-inline`: where the per-page policy exists, the intersection
requires a hash, so the allowance has no effect. It matters only on an HTML
response without the `<meta>` element (threat 2). `style-src` is `'self'` with no
exceptions. `unsafe-eval` and WebSocket sources are added only by `next dev`.

Alternatives rejected: nonces force dynamic rendering and cannot work in a static
export; experimental SRI covers external files, not Next.js inline payload
scripts; per-route header hashes cannot be expressed on static hosts.

The hash step runs only on build output. It must never process HTML that includes
visitor input, which would hash an attacker's script into the allow list.
