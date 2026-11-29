# Performance report

Date: 2026-11-29. **Lab measurements** of the production static export served over
loopback by `scripts/serve-static.ts` with gzip, on one development machine (8
cores, 31 GiB) and on a GitHub runner. No field data, real network or physical
phone, and the deployed host has not been performance tested.

## Targets and measurements

| Target                       | Measured                                                                                                  | Source                                          |
| ---------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Lighthouse performance ≥ 95  | home 98, article 100, knowledge 100                                                                       | Lighthouse 13.6, mobile simulation, 3 runs each |
| Lighthouse accessibility 100 | 100 on all three                                                                                          | same                                            |
| LCP ≤ 2.5 s                  | Lighthouse: home 2.40–2.41 s, article 0.91 s, knowledge 0.75 s. Throttled browser: 1.25 s, 0.73 s, 0.69 s | see below                                       |
| INP ≤ 200 ms                 | 24–32 ms for one click per page                                                                           | throttled browser, lab only                     |
| CLS ≤ 0.1                    | ≤ 0.0002                                                                                                  | both methods                                    |
| Initial JavaScript < 150 kB  | 141.6 kB (home)                                                                                           | gzip, Size Limit                                |
| Initial CSS ≤ 35 kB          | 6.4 kB                                                                                                    | gzip, Size Limit                                |
| Homepage transfer < 500 kB   | 256.5 kB before scrolling                                                                                 | browser network accounting                      |

Lighthouse also reported best practices 100 and SEO 100.

## On the GitHub runner

First [CI run](https://github.com/rogerolowski69/cybersec-nextjs-front/actions/runs/46238122104),
`ubuntu-24.04`, taken after the footer and contact pages changed; the table above
predates those changes.

| Page           | Lighthouse performance, 3 runs | LCP, median run | Throttled browser LCP / INP | Transfer |
| -------------- | ------------------------------ | --------------- | --------------------------- | -------- |
| Home           | 73, 98, 98                     | 2.39 s          | 1.26 s / 32 ms              | 256.7 kB |
| Article        | 100, 100, 100                  | 0.92 s          | 0.70 s / 24 ms              | 217.7 kB |
| Knowledge base | 100, 100, 100                  | 0.76 s          | 0.68 s / 32 ms              | 212.1 kB |

Accessibility, best practices and SEO scored 100 in all nine runs, and CLS was
0. One homepage run scored 73 (LCP 2.79 s, total blocking time 1049 ms); the
assertions use the median run, so the job passed.

## Method

- **Throttled browser** (`pnpm test:perf`): Pixel 7 emulation, 4× CPU slowdown,
  150 ms latency, 1.6 Mbit/s down, cache off, `web-vitals` 6.2.3.
- **Lighthouse** (`pnpm lighthouse`): simulated throttling; assertions use the
  median run.

The two LCP figures differ because Lighthouse models the load rather than
applying the delay. Both are reported.

## Caveats

- The homepage LCP margin is about 0.1 s. In earlier runs of nearly the same
  build it ranged from 2.43 to 2.54 s while the machine was busy, and one CI run
  reached 2.79 s, so the assertion may fail intermittently.
- INP from a scripted click says little about real interaction latency.
- The standard and standalone server profiles were not performance tested.

## Improvements made from measurements

| Problem                         | Change                                                          | Before → after               |
| ------------------------------- | --------------------------------------------------------------- | ---------------------------- |
| Layout shift when fonts arrived | monospace fallback; stacked phone buttons                       | CLS 0.098 → 0.001 or lower   |
| Homepage LCP over target        | one weight per web font, system body font, 720 px image variant | 2.71 s → 2.40 s (Lighthouse) |
| Transfer size                   | same changes                                                    | 301 → 257 kB                 |
