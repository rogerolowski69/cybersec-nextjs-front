# Accessibility report

Date: 2026-11-29. Chromium, production static export; the same suites also passed
locally against the OpenResty container. The axe and end-to-end suites passed in
the first CI run on GitHub. They were not run against the deployed site.

## Automated results

| Check                                     | Coverage                                                             | Result                          |
| ----------------------------------------- | -------------------------------------------------------------------- | ------------------------------- |
| axe (WCAG 2.0–2.2 A/AA and best practice) | all 87 sitemap pages and a 404, at 1366 px and 360 px                | 0 violations                    |
| axe, interactive states                   | search results, loaded calculator, open mobile menu                  | 0 violations                    |
| Lighthouse accessibility                  | home, one article, knowledge base                                    | 100                             |
| Reflow                                    | every sitemap page at 320 px                                         | no page-level horizontal scroll |
| Keyboard                                  | skip link, focus outline on first 14 stops, search without a pointer | pass                            |
| Reduced motion                            | video control removed; motion tokens set to zero                     | pass                            |
| JavaScript disabled                       | homepage, articles, navigation; every page has a heading and text    | pass                            |

## Design measures

One `h1` per page; landmarks and labelled navigation; breadcrumbs; severity and
status written as text, not colour alone; text alternatives for diagrams (list or
source); focusable scroll regions for wide tables, code, equations and diagrams;
44 px minimum height on primary controls.

## Found and fixed

- Wide display equations could not be scrolled by keyboard on phones.
- The homepage overflowed horizontally on phones.
- Diagrams shrank to unreadable size on phones (found by inspection).

## Not verified

No screen reader testing (including how MathML and diagrams are announced), no
forced-colours or 200–400 % text zoom review, no Firefox or Safari, no testing
with disabled users. **This is not a WCAG conformance claim**; automated tools
detect only part of the criteria.
