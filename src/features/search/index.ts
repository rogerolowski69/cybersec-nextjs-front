import MiniSearch, { type Options } from "minisearch";
import type { Collection } from "../../config/taxonomy.ts";
import type { ContentDocument } from "../../lib/content/types.ts";

export type SearchHit = {
  id: string;
  href: string;
  title: string;
  description: string;
  collection: Collection;
  readingMinutes: number;
};

type SearchRecord = SearchHit & {
  tags: string;
  headings: string;
  text: string;
};

// Shared by the build-time indexer and the browser so the two cannot drift.
const OPTIONS: Options<SearchRecord> = {
  fields: ["title", "description", "tags", "headings", "text"],
  storeFields: ["href", "title", "description", "collection", "readingMinutes"],
  searchOptions: {
    boost: { title: 4, tags: 3, headings: 2, description: 2 },
    combineWith: "AND",
    prefix: (term) => term.length > 2,
    fuzzy: (term) => (term.length > 4 ? 0.2 : false),
  },
};

export function buildSearchIndex(documents: ContentDocument[]): string {
  const index = new MiniSearch<SearchRecord>(OPTIONS);
  index.addAll(
    documents.map((document) => ({
      id: document.id,
      href: document.href,
      title: document.title,
      description: document.description,
      collection: document.collection,
      readingMinutes: document.readingMinutes,
      tags: document.tags.join(" "),
      headings: document.headings.map((heading) => heading.text).join(" "),
      text: document.text,
    })),
  );
  return JSON.stringify(index);
}

export function openSearchIndex(serialised: string): (query: string) => SearchHit[] {
  const index = MiniSearch.loadJSON<SearchRecord>(serialised, OPTIONS);
  return (query) => {
    if (!query.trim()) return [];
    return index.search(query).map((result) => ({
      id: String(result.id),
      href: String(result.href),
      title: String(result.title),
      description: String(result.description),
      collection: result.collection as Collection,
      readingMinutes: Number(result.readingMinutes),
    }));
  };
}
