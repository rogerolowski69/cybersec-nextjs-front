import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/layouts/page-header";
import { ResearchStatus, TechnologyBadge } from "@/components/mdx/badges";
import { ReferenceList } from "@/components/mdx/blocks";
import { DemonstrationNotice, Warning } from "@/components/mdx/notices";
import { DocumentGrid } from "@/components/sections/document-card";
import { Section } from "@/components/sections/section";
import { AppLink } from "@/components/ui/app-link";
import { Badge } from "@/components/ui/badge";
import { absoluteUrl, site } from "@/config/site";
import { CATEGORY_LABELS, COLLECTION_LABELS } from "@/config/taxonomy";
import { allDocuments } from "@/lib/content";
import { adjacent, relatedTo } from "@/lib/content/select";
import type { DocumentMeta } from "@/lib/content/types";
import { formatDate } from "@/lib/format";
import { JsonLd } from "@/lib/metadata/json-ld";
import { asset } from "@/lib/paths";
import { TableOfContents } from "./table-of-contents";

function Facts({ document }: { document: DocumentMeta }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <ResearchStatus status={document.status} />
        <Badge>
          <span className="sr-only">Difficulty: </span>
          {document.difficulty}
        </Badge>
        <AppLink href={`/categories/${document.category}/`}>
          <Badge variant="steel" className="min-h-6 hover:border-secondary">
            {CATEGORY_LABELS[document.category]}
          </Badge>
        </AppLink>
      </div>
      <p className="font-mono text-xs text-muted-foreground">
        {document.author} · Published{" "}
        <time dateTime={document.publishedAt}>{formatDate(document.publishedAt)}</time> ·
        Last updated{" "}
        <time dateTime={document.updatedAt}>{formatDate(document.updatedAt)}</time> ·{" "}
        {document.readingMinutes} min read
      </p>
      <ul aria-label="Tags" className="flex flex-wrap gap-x-3">
        {document.tags.map((tag) => (
          <li key={tag}>
            <AppLink
              href={`/tags/${tag}/`}
              className="inline-block py-1 font-mono text-sm text-accent-strong hover:underline"
            >
              #{tag}
            </AppLink>
          </li>
        ))}
      </ul>
    </>
  );
}

function ProjectBrief({ project }: { project: DocumentMeta }) {
  return (
    <dl className="mb-10 grid gap-4 rounded-lg border border-border bg-elevated p-5 text-sm">
      <div>
        <dt className="eyebrow">Problem</dt>
        <dd>{project.problem}</dd>
      </div>
      <div>
        <dt className="eyebrow">Architecture</dt>
        <dd>{project.architecture}</dd>
      </div>
      <div>
        <dt className="eyebrow">Research objectives</dt>
        <dd>
          <ul className="list-disc pl-5">
            {project.objectives?.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        </dd>
      </div>
    </dl>
  );
}

export function DocumentView({
  document,
  children,
}: {
  document: DocumentMeta;
  children: ReactNode;
}) {
  const everything = allDocuments();
  const related = relatedTo(document, everything);
  const { previous, next } = adjacent(document, everything);
  const label = COLLECTION_LABELS[document.collection];

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: document.title,
          description: document.description,
          datePublished: document.publishedAt,
          dateModified: document.updatedAt,
          author: { "@type": "Person", name: document.author },
          publisher: { "@type": "Organization", name: site.name },
          mainEntityOfPage: absoluteUrl(document.href),
          keywords: document.tags.join(", "),
        }}
      />
      <PageHeader
        eyebrow={label}
        title={document.title}
        lead={document.description}
        trail={[
          { href: `/${document.collection}/`, label },
          { href: document.href, label: document.title },
        ]}
      >
        <Facts document={document} />
      </PageHeader>

      <div className="shell grid gap-10 pt-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="min-w-0">
          <div className="mb-8 flex max-w-(--measure) flex-col gap-3">
            {document.draft && (
              <Warning title="Draft">
                This page is excluded from production builds.
              </Warning>
            )}
            {document.demonstration && <DemonstrationNotice />}
          </div>
          {document.cover && (
            // biome-ignore lint/performance/noImgElement: trusted local file; no optimiser in static export.
            <img
              src={asset(document.cover)}
              alt={document.coverAlt}
              className="mb-8 h-auto w-full max-w-(--measure) rounded-lg"
            />
          )}
          {document.collection === "projects" && (
            <div className="max-w-(--measure)">
              <ProjectBrief project={document} />
            </div>
          )}
          <div className="prose-forge">{children}</div>

          <footer className="prose-forge mt-12 border-t border-border pt-2">
            {document.technologies.length > 0 && (
              <>
                <h2 id="technologies">Technologies</h2>
                <p className="flex flex-wrap gap-2">
                  {document.technologies.map((name) => (
                    <TechnologyBadge key={name} name={name} />
                  ))}
                </p>
              </>
            )}
            {document.repositoryUrl && (
              <p>
                <a
                  href={document.repositoryUrl}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5"
                >
                  Source repository
                  <ExternalLink aria-hidden className="size-3.5" />
                </a>
              </p>
            )}
            {document.references.length > 0 && (
              <>
                <h2 id="references">References</h2>
                <ReferenceList items={document.references} />
              </>
            )}
          </footer>
        </div>
        <TableOfContents headings={document.headings} />
      </div>

      <nav
        aria-label="Previous and next"
        className="shell mt-12 grid gap-4 sm:grid-cols-2"
      >
        {previous && (
          <AppLink
            href={previous.href}
            rel="prev"
            className="rounded-lg border border-border p-4 hover:border-accent"
          >
            <span className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
              <ArrowLeft aria-hidden className="size-3.5" /> Previous
            </span>
            <span className="font-bold">{previous.title}</span>
          </AppLink>
        )}
        {next && (
          <AppLink
            href={next.href}
            rel="next"
            className="rounded-lg border border-border p-4 text-right hover:border-accent sm:col-start-2"
          >
            <span className="flex items-center justify-end gap-1.5 font-mono text-xs text-muted-foreground">
              Next <ArrowRight aria-hidden className="size-3.5" />
            </span>
            <span className="font-bold">{next.title}</span>
          </AppLink>
        )}
      </nav>

      {related.length > 0 && (
        <Section id="related" eyebrow="Continue" title="Related publications">
          <DocumentGrid documents={related} />
        </Section>
      )}
    </article>
  );
}
