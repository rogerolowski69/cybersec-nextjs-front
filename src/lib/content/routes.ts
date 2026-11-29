import { STATIC_ROUTES } from "../../config/taxonomy.ts";
import { tagCounts } from "./select.ts";
import type { DocumentMeta } from "./types.ts";

/** Every HTML page that exists for a set of published documents. */
export function sitemapRoutes(documents: DocumentMeta[]): string[] {
  return [
    ...STATIC_ROUTES.filter((route) => route.endsWith("/")),
    ...tagCounts(documents).map(([tag]) => `/tags/${tag}/`),
    ...new Set(documents.map((d) => `/categories/${d.category}/`)),
    ...documents.map((d) => d.href),
  ];
}
