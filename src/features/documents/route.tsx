import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Collection } from "@/config/taxonomy";
import { loaders } from "@/generated/content";
import { findDocument, inCollection } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata/page";
import { DocumentView } from "./document-view";

export type DocumentProps = { params: Promise<{ slug: string }> };

async function resolve(collection: Collection, { params }: DocumentProps) {
  const { slug } = await params;
  return findDocument(collection, slug) ?? notFound();
}

export const documentParams = (collection: Collection) =>
  inCollection(collection).map(({ slug }) => ({ slug }));

export async function documentMetadata(
  collection: Collection,
  props: DocumentProps,
): Promise<Metadata> {
  const document = await resolve(collection, props);
  return pageMetadata({
    title: document.title,
    description: document.description,
    path: document.href,
    image: `${collection}-${document.slug}`,
    article: document,
  });
}

export async function DocumentPage({
  collection,
  ...props
}: DocumentProps & { collection: Collection }) {
  const document = await resolve(collection, props);
  const load = loaders[document.id] ?? notFound();
  const { default: Body } = await load();
  return (
    <DocumentView document={document}>
      <Body />
    </DocumentView>
  );
}
