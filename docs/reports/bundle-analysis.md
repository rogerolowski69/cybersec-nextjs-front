# Bundle analysis

Date: 2026-11-29. Static export of the production build, figures from the first
CI run on GitHub. Reproduce with
`pnpm build:static && pnpm size && pnpm report:bundle`; `pnpm analyze` writes the
Turbopack analyzer data to `.next/diagnostics/analyze`.

## Initial assets per page (gzip, kB = 1000 bytes)

| Page                                              | HTML | JavaScript | CSS |
| ------------------------------------------------- | ---: | ---------: | --: |
| /                                                 | 19.3 |      141.6 | 6.4 |
| /research/                                        |  8.3 |      140.6 | 6.4 |
| /research/evolutionary-kernel-fuzzing/            | 16.8 |      140.6 | 6.4 |
| /research/neural-network-architecture-comparison/ | 13.8 |      140.6 | 6.4 |
| /knowledge/                                       | 10.4 |      141.4 | 6.4 |
| /contact/                                         |  6.3 |      139.9 | 6.4 |

Budgets enforced: JavaScript 150 kB, CSS 35 kB.

## Composition

Nearly all initial JavaScript is the framework: pages differ by about 2 kB. The
two largest chunks loaded are 71.6 kB and 46.3 kB gzip. A 39.4 kB polyfill chunk
is marked `nomodule`, so current browsers skip it and it is excluded above.
Lighthouse also reports about 14 KiB of polyfills inside a framework chunk, which
the application does not control.

## Loaded on demand

Search (panel, MiniSearch and index), the calculator and the video.

## Changes made from measurements

| Change                                                                                    | Effect                               |
| ----------------------------------------------------------------------------------------- | ------------------------------------ |
| Removed the class merger from the navigation link, the one client component on every page | homepage JavaScript 150.6 → 141.6 kB |
| Native button in the on-demand loader                                                     | knowledge base 152.2 → 141.4 kB      |

The margin under 150 kB is about 8 kB, so treat any new client dependency as a
budget decision.
