import type { Collection } from "../../config/taxonomy.ts";
import type { Heading } from "./parse.ts";
import type { BaseFrontmatter, ProjectFields } from "./schema.ts";

export type DocumentMeta = Omit<BaseFrontmatter, "updatedAt" | "readingMinutes"> &
  Partial<ProjectFields> & {
    id: string;
    collection: Collection;
    href: string;
    updatedAt: string;
    readingMinutes: number;
    headings: Heading[];
  };

export type ContentDocument = DocumentMeta & { text: string };
