import type { Category } from "../../config/taxonomy.ts";
import type { DocumentMeta } from "./types.ts";

/** Newest first; slug breaks ties so output never depends on file system order. */
export function compareDocuments(a: DocumentMeta, b: DocumentMeta): number {
  return b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug);
}

export function byTag<T extends DocumentMeta>(documents: T[], tag: string): T[] {
  return documents.filter((document) => document.tags.includes(tag));
}

export function byCategory<T extends DocumentMeta>(
  documents: T[],
  category: Category,
): T[] {
  return documents.filter((document) => document.category === category);
}

export function tagCounts(documents: DocumentMeta[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const tag of documents.flatMap((document) => document.tags)) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
}

export function relatedTo<T extends DocumentMeta>(
  source: DocumentMeta,
  documents: T[],
  limit = 3,
): T[] {
  const score = (candidate: T): number => {
    const explicit = source.related.includes(candidate.id) ? 100 : 0;
    const tags = candidate.tags.filter((tag) => source.tags.includes(tag)).length;
    const category = candidate.category === source.category ? 1 : 0;
    return explicit + tags * 2 + category;
  };
  return documents
    .filter((candidate) => candidate.id !== source.id)
    .map((candidate) => ({ candidate, points: score(candidate) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points || compareDocuments(a.candidate, b.candidate))
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

/** `documents` must already be ordered newest first. */
export function adjacent<T extends DocumentMeta>(
  source: DocumentMeta,
  documents: T[],
): { previous: T | undefined; next: T | undefined } {
  const peers = documents.filter((d) => d.collection === source.collection);
  const index = peers.findIndex((d) => d.id === source.id);
  return {
    previous: peers[index + 1],
    next: index > 0 ? peers[index - 1] : undefined,
  };
}
