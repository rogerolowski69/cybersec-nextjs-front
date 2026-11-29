/** Read access to the build-time manifest. Server components only. */

import type { Category, Collection } from "@/config/taxonomy";
import { diagrams, documents } from "@/generated/content";
import { byCategory, byTag, tagCounts } from "./select";
import type { DocumentMeta } from "./types";

export const allDocuments = (): DocumentMeta[] => documents;

export const inCollection = (collection: Collection): DocumentMeta[] =>
  documents.filter((document) => document.collection === collection);

export const findDocument = (
  collection: Collection,
  slug: string,
): DocumentMeta | undefined =>
  documents.find((d) => d.collection === collection && d.slug === slug);

export const featured = (collection: Collection, limit: number): DocumentMeta[] =>
  inCollection(collection)
    .filter((document) => document.featured)
    .slice(0, limit);

export const documentsTagged = (tag: string): DocumentMeta[] => byTag(documents, tag);

export const documentsInCategory = (category: Category): DocumentMeta[] =>
  byCategory(documents, category);

export const allTags = (): [string, number][] => tagCounts(documents);

export const findDiagram = (name: string) => diagrams[name];
