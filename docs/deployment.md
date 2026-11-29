# Deployment

Nothing in this repository deploys by itself. The commands below change real
hosts; run them deliberately.

## Choose a profile

|                                                                                                    | Static export                                    | Standard Next.js                        |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------ | --------------------------------------- |
| Build                                                                                              | `pnpm build:static` → `out/`                     | `pnpm build` or `pnpm build:standalone` |
| Hosts                                                                                              | GitHub Pages, OpenResty, any CDN or object store | Vercel, Node, containers                |
| Response headers                                                                                   | set by the host                                  | sent by Next.js                         |
| Server Actions, request-time rendering, ISR, rewrites, redirects, proxy, `next/image` optimisation | **not available**                                | available                               |

The site currently uses none of the server-only features, so both behave the same.
Adding one makes the static profile fail to build. A nonce-based CSP would require
dynamic rendering and is therefore also server-only.

Set `SITE_URL` (including any sub-path) at build time. With an `https://` value,
the standard profile also sends HSTS and `upgrade-insecure-requests`.

## GitHub Pages

This is the live profile: <https://rogerolowski69.github.io/cybersec-nextjs-front/>.
`deploy-pages` first succeeded on 2026-11-29. To publish again, run it from the
Actions tab; a push alone does not deploy. **Rollback:** revert the commit on
`main` and run the workflow again.

Setup, done once:

1. Repository settings → Pages → Source: **GitHub Actions**.
2. Optionally set repository variables `SITE_NAME`, `SITE_AUTHOR`,
   `SITE_CONTACT_EMAIL`, `SITE_SECURITY_EMAIL`, `SITE_GITHUB_URL`,
   `SITE_SECURITY_REPORT_URL`. Unset values use `src/config/site.ts`.
3. Run the `deploy-pages` workflow manually. It reads the address and base path
   from Pages.

Limitation: GitHub Pages cannot set custom headers. Visitors get the per-page
`<meta>` script policy, but **no** `frame-ancestors`, `X-Frame-Options`,
`nosniff`, `Referrer-Policy` or `Permissions-Policy`. The live site does receive
HSTS (`max-age=31556952`) and `Cache-Control: max-age=600` from GitHub. HTTPS
enforcement is a Pages setting and is on. Put a CDN or proxy in front if the
missing headers matter.

On a project site, `security.txt` sits under the repository path, not at the
origin root where RFC 9116 expects it.

## Other static hosts and CDNs

Upload `out/`. Configure:

- the headers listed in `infrastructure/openresty/security-headers-https.conf`;
- `Cache-Control: public, max-age=31536000, immutable` for `/_next/static/*`;
- `public, max-age=0, must-revalidate` for HTML and everything else;
- directory indexes, and `404.html` as the error page;
- compression for HTML, CSS, JavaScript, JSON, XML and SVG.

Include the hidden `.well-known` directory in the upload.

## OpenResty on a VPS

```bash
SITE_URL=https://example.org pnpm build:static
release=/var/www/portfolio/releases/$(date -u +%Y%m%dT%H%M%SZ)
rsync -a out/ "deploy@example.org:$release/"
ssh deploy@example.org "ln -sfn '$release' /var/www/portfolio/current"
```

Server setup, once:

1. Copy `infrastructure/openresty/` to `/etc/openresty/site/`.
2. Copy `vps-tls.conf.example` to `vps-tls.conf`; replace `example.org`.
3. In the `http` block of the main configuration, include `http-common.conf` and
   `vps-tls.conf`. Remove duplicate `include mime.types`, `gzip` or `sendfile`
   directives from the main file.
4. Run `openresty -t`, then reload.

**Rollback:** list `releases/`, point `current` at the previous directory with
`ln -sfn`, and verify. No reload is needed. Keep at least three releases.

## Containers (rootless Podman)

```bash
podman build --format docker -f infrastructure/containers/Containerfile.static \
  --build-arg SITE_URL=https://example.org -t research-portfolio:2026-11-29 .
podman tag research-portfolio:2026-11-29 research-portfolio:static
cp infrastructure/containers/portfolio-static.container ~/.config/containers/systemd/
systemctl --user daemon-reload
systemctl --user start portfolio-static
```

The static image listens on 8080, runs as UID 10001, needs only a `/tmp` tmpfs and
answers `/healthz`. It speaks HTTP; terminate TLS in front of it and mount
`security-headers-https.conf` over `/etc/openresty/site/security-headers.conf`.
Use `loginctl enable-linger <user>` for start at boot.

Standalone server:

```bash
podman build --format docker -f infrastructure/containers/Containerfile.standalone \
  --build-arg SITE_URL=https://example.org -t research-portfolio:standalone .
podman run -d --name portfolio --read-only \
  --tmpfs /app/.next/cache:rw,size=64m,mode=1777 --tmpfs /tmp \
  --cap-drop=all --security-opt=no-new-privileges \
  -p 127.0.0.1:3000:3000 research-portfolio:standalone
```

`--format docker` keeps the `HEALTHCHECK`; the OCI format drops it.

**Docker:** the same files work with `docker build` (omit `--format`) and
`docker run`. [CI](https://github.com/rogerolowski69/cybersec-nextjs-front/actions/runs/46238122104) built both images
with Docker and smoke tested the hardened static one. Local testing used Podman.

**Rollback:** tag every release. Retag the previous image as `:static` (or
`:standalone`) and restart the unit.

Base images are pinned by digest and then patched with `apk upgrade`. Rebuild
regularly and update the digests (Dependabot proposes this).

## OpenResty in front of the Next.js server

Use `proxy.conf.example`. Next.js sends the headers, so the proxy does not repeat
them. If you cache at the proxy or a CDN, purge on every deployment: Next.js marks
static pages `s-maxage=31536000`.

## Vercel (not verified)

Import the repository and set the variables above. Node 26 is available according
to Vercel's documentation, and the project's `pnpm build` script injects the page
policy after `next build`. **This has not been tested on Vercel.** After the first
preview deployment:

1. Confirm pnpm 12.23.0 was used (Vercel may need Corepack enabled).
2. View the source of a page and confirm the
   `<meta http-equiv="Content-Security-Policy">` element is present. If it is
   missing, pages are protected only by the weaker header policy.
3. Run `BASE_URL=https://<preview> pnpm test:server`.

Rollback: promote the previous deployment in the Vercel dashboard.

## TLS

Use TLS 1.2 and 1.3 only, automate certificate renewal and monitor expiry. The
shipped HSTS value has no `includeSubDomains` or `preload`; add them only after
checking every subdomain, because they are hard to reverse.

## After any deployment

For hosts that send the configured headers (the security project fails on GitHub
Pages, which cannot send them, and expects a site at the domain root):

```bash
curl -sI https://example.org/ | grep -i -E 'content-security|strict-transport|cache-control'
BASE_URL=https://example.org pnpm exec playwright test --project=security
```
