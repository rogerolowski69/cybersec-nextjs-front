# 8. Fonts and hero artwork

## Context

Variable fonts and a proportional fallback caused layout shift (CLS 0.098) and pushed simulated LCP to about 2.7 s.

## Decision

Ship one Raleway weight (800) for headings and JetBrains Mono 400; use system sans for body text; use a monospace fallback; stack hero buttons on phones. Render the artwork from an original Blender scene and serve AVIF with WebP fallback. The video is optional and loads on click.

## Consequences

Lab LCP and CLS meet the targets, with a small LCP margin on the homepage. Bold monospace text is synthesised by the browser.
