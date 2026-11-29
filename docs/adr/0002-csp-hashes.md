# 2. Script policy by post-build hashes

## Context

Next.js emits inline scripts carrying server component data. Nonces require dynamic rendering. Static hosts cannot compute headers per page.

## Decision

After the build, insert into each HTML file a `<meta>` policy listing the hashes of its inline scripts. Send a general header policy as well.

## Consequences

Strict scripts on static hosting. The header policy keeps `unsafe-inline` (reviewed in the threat model). The build edits Next.js output in `.next/server/app`, an internal layout that an upgrade could change; the security tests on all profiles would detect it.
