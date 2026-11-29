import { PageHeader } from "@/components/layouts/page-header";
import { DocumentGrid } from "@/components/sections/document-card";
import { Section } from "@/components/sections/section";
import { AppLink } from "@/components/ui/app-link";
import { CATEGORIES, CATEGORY_LABELS } from "@/config/taxonomy";
import { SearchLauncher } from "@/features/search/search-launcher";
import { allTags, documentsInCategory, inCollection } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata/page";

const description =
  "Reference articles, with search, categories and tags across every publication.";

export const metadata = pageMetadata({
  title: "Knowledge base",
  description,
  path: "/knowledge/",
});

export default function KnowledgePage() {
  const articles = inCollection("knowledge");
  const categories = CATEGORIES.filter((c) => documentsInCategory(c).length > 0);

  return (
    <>
      <PageHeader
        eyebrow="Knowledge"
        title="Knowledge base"
        lead={description}
        trail={[{ href: "/knowledge/", label: "Knowledge" }]}
      />
      <section id="search" aria-label="Search" className="shell pt-8">
        <div className="max-w-(--measure)">
          <SearchLauncher
            fallback={
              <p className="text-sm text-muted-foreground">
                Search needs JavaScript. The categories, tags and article list below work
                without it.
              </p>
            }
          />
        </div>
      </section>
      <Section id="categories" eyebrow="Navigate" title="Categories">
        <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <li key={category} className="border-b border-border">
              <AppLink
                href={`/categories/${category}/`}
                className="flex min-h-11 items-center justify-between hover:text-accent-strong"
              >
                {CATEGORY_LABELS[category]}
                <span className="font-mono text-xs text-muted-foreground">
                  {documentsInCategory(category).length}
                </span>
              </AppLink>
            </li>
          ))}
        </ul>
      </Section>
      <Section
        id="tags"
        eyebrow="Discover"
        title="Popular tags"
        more={{ href: "/tags/", label: "All tags" }}
      >
        <ul className="flex flex-wrap gap-2">
          {allTags()
            .slice(0, 14)
            .map(([tag, count]) => (
              <li key={tag}>
                <AppLink
                  href={`/tags/${tag}/`}
                  className="inline-flex min-h-8 items-center gap-2 rounded-sm border border-border px-2.5 font-mono text-sm hover:border-accent"
                >
                  #{tag}
                  <span className="text-muted-foreground">{count}</span>
                </AppLink>
              </li>
            ))}
        </ul>
      </Section>
      <Section id="articles" eyebrow="Reference" title="Articles">
        <DocumentGrid documents={articles} />
      </Section>
    </>
  );
}
