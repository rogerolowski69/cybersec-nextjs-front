import { ResearchStatus } from "@/components/mdx/badges";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { StretchedLink } from "@/components/ui/stretched-link";
import { CATEGORY_LABELS, COLLECTION_LABELS } from "@/config/taxonomy";
import type { DocumentMeta } from "@/lib/content/types";
import { formatDate } from "@/lib/format";

function DocumentCard({
  document,
  headingLevel: Heading = "h3",
}: {
  document: DocumentMeta;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <Card interactive>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="steel">{COLLECTION_LABELS[document.collection]}</Badge>
        <ResearchStatus status={document.status} />
        {document.demonstration && document.status !== "demonstration" && (
          <Badge>Demonstration</Badge>
        )}
        {document.draft && <Badge variant="accent">Draft</Badge>}
      </div>
      <Heading className="text-lg font-bold">
        <StretchedLink href={document.href}>{document.title}</StretchedLink>
      </Heading>
      <p className="text-sm text-muted-foreground">{document.description}</p>
      <p className="mt-auto pt-2 font-mono text-xs text-muted-foreground">
        <time dateTime={document.publishedAt}>{formatDate(document.publishedAt)}</time>
        {" · "}
        {document.readingMinutes} min · {CATEGORY_LABELS[document.category]}
      </p>
    </Card>
  );
}

export function DocumentGrid({
  documents,
  headingLevel,
}: {
  documents: DocumentMeta[];
  headingLevel?: "h2" | "h3";
}) {
  if (documents.length === 0) {
    return <p className="text-muted-foreground">Nothing is published here yet.</p>;
  }
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {documents.map((document) => (
        <li key={document.id} className="grid">
          <DocumentCard document={document} {...(headingLevel && { headingLevel })} />
        </li>
      ))}
    </ul>
  );
}
