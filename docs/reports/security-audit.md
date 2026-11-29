# Security audit report

Date: 2026-11-29. A self-assessment by the build agent using automated tools and
review. It is not an independent audit or a penetration test.

## Results

| Check                                   | Method                                                                                       | Result                                                      |
| --------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Response headers                        | Playwright against the preview server, `next start`, standalone and OpenResty                | Pass                                                        |
| Per-page script policy                  | Every sitemap page and a 404: hashes cover every inline script; no inline styles or handlers | Pass                                                        |
| Enforcement                             | Browser blocks an injected script and an injected event handler                              | Pass                                                        |
| Policy violations, third-party requests | Every sitemap page loaded in Chromium                                                        | None                                                        |
| Drafts, source maps, `.env`             | Export scan and HTTP probes                                                                  | None published                                              |
| Repository secrets                      | `trivy fs --scanners secret`                                                                 | 0 findings                                                  |
| Containerfile configuration             | `trivy fs --scanners misconfig`                                                              | 0 findings                                                  |
| Images: Trivy 0.76.2                    | vulnerabilities and secrets                                                                  | 0 and 0 on both                                             |
| Images: Grype 0.122.1                   | vulnerabilities                                                                              | Open findings below                                         |
| Dependencies                            | `pnpm audit`, OSV-Scanner 2.7.1                                                              | No known vulnerabilities                                    |
| CI on GitHub (`ubuntu-24.04`)           | security tests on the static preview, `pnpm audit`, Docker builds                            | Pass                                                        |
| Live site                               | 17 addresses; Chromium at desktop and phone size on 4 pages                                  | Expected status codes; no console errors or failed requests |
| Container hardening                     | Run with read-only root, all capabilities dropped, no-new-privileges, UID 10001              | Both pass browser tests and health checks                   |

## Headers sent

`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options:
DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`,
`Cross-Origin-Opener-Policy: same-origin`, and on HTTPS configurations
`Strict-Transport-Security: max-age=31536000`.

## Published deployment

Checked 2026-11-29 on <https://rogerolowski69.github.io/cybersec-nextjs-front/>.

| Item                                | State                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------ |
| Per-page script policy              | Present                                                                        |
| Headers from GitHub Pages           | HSTS only; none of the other headers listed above                              |
| `security.txt`                      | Served under the project path, not the origin root                             |
| Private vulnerability reporting     | Enabled                                                                        |
| Secret scanning and push protection | Enabled                                                                        |
| Branch protection on `main`         | **Not configured**                                                             |
| Dependabot security updates         | **Disabled**                                                                   |
| Dependabot npm version updates      | **Failing**, see the [dependency audit](dependency-audit.md#automated-updates) |

## Fixed during the build

| Finding                                                                         | Fix                                    |
| ------------------------------------------------------------------------------- | -------------------------------------- |
| npm advisories: 7 across `vite` (test tooling) and `katex` (build time), 1 high | `vite` 8.3.8; override `katex` 0.19.1  |
| Fixable Alpine packages in both base images (including libxml2, OpenSSL, zlib)  | `apk upgrade` in runtime stages        |
| OpenResty pinned to an amd64-only digest                                        | Pinned to the multi-architecture index |
| Unrecognised `browsing-topics` permission                                       | Removed                                |

## Open findings

Grype counts include repeats per package: static image 23 high, 15 medium, 4
low; standalone image 10 high, 7 medium. Trivy reports none of these, so the
databases disagree. Exploitability was **not** assessed.

1. **Alpine `libcrypto3`/`libssl3` 3.5.9-r1, both images, no fixed package
   listed:** CVE-2026-107493, -107494, -121482, -124709, -84786.
2. **OpenSSL 3.5.8 bundled with OpenResty 1.31.9.1, static image:**
   CVE-2026-54873, -72897, -84782, -84784, -84786, -88823, -95691, -95692,
   -107493, -107494, -107496, -121482, -124709. Upstream OpenSSL releases fix
   them; the pinned OpenResty image (the current tag for that version) does not
   include one. The shipped container has no TLS listener. **An OpenResty that
   terminates TLS on a VPS does use OpenSSL: check its version first.**

Re-scan before deploying and update the digests when fixed images appear.

## Accepted risks

- The header policy allows `'unsafe-inline'` scripts; see the
  [threat model](../threat-model.md#content-security-policy).
- GitHub Pages cannot send security headers.
- The standalone image contains `sharp` and `libvips`, which this site does not
  use at run time. Excluding them from output tracing would shrink the image.

## Not covered

Penetration testing, static security analysis beyond type checking and linting,
`hadolint`/`actionlint` (not installed), TLS configuration of the OpenResty
examples (not run with certificates) and testing of the live host beyond the
checks above.
