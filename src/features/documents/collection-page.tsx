import type { Metadata } from "next";
import { PageHeader } from "@/components/layouts/page-header";
import { DocumentGrid } from "@/components/sections/document-card";
import { ProjectCard } from "@/components/sections/project-card";
import { AppLink } from "@/components/ui/app-link";
import { CATEGORY_LABELS, COLLECTION_LABELS, type Collection } from "@/config/taxonomy";
import { inCollection } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata/page";

const LEADS: Record<Exclude<Collection, "knowledge">, [title: string, lead: string]> = {
  research: [
    "Research publications",
    "Methods and evaluation designs, with their limits stated up front.",
  ],
  projects: [
    "Engineering projects",
    "Case studies covering the problem, the architecture and the current status.",
  ],
  labs: [
    "Research laboratories",
    "Documentation for isolated environments built to run experiments safely.",
  ],
  writeups: [
    "Security writeups",
    "Focused technical analyses of systems, pipelines and defences.",
  ],
};

export function collectionMetadata(collection: keyof typeof LEADS): Metadata {
  const [title, description] = LEADS[collection];
  return pageMetadata({ title, description, path: `/${collection}/` });
}

export function CollectionPage({ collection }: { collection: keyof typeof LEADS }) {
  const [title, lead] = LEADS[collection];
  const documents = inCollection(collection);
  const categories = [...new Set(documents.map((document) => document.category))].sort();

  return (
    <>
      <PageHeader
        eyebrow={COLLECTION_LABELS[collection]}
        title={title}
        lead={lead}
        trail={[{ href: `/${collection}/`, label: COLLECTION_LABELS[collection] }]}
      >
        <ul aria-label="Browse by category" className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <li key={category}>
              <AppLink
                href={`/categories/${category}/`}
                className="inline-flex min-h-8 items-center rounded-sm border border-border px-2.5 font-mono text-xs hover:border-accent"
              >
                {CATEGORY_LABELS[category]}
              </AppLink>
            </li>
          ))}
        </ul>
      </PageHeader>
      <div className="shell pt-10">
        <h2 className="sr-only">All {COLLECTION_LABELS[collection].toLowerCase()}</h2>
        {collection === "projects" ? (
          <ul className="grid gap-4 lg:grid-cols-2">
            {documents.map((project) => (
              <li key={project.id} className="grid">
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        ) : (
          <DocumentGrid documents={documents} />
        )}
      </div>
    </>
  );
}
