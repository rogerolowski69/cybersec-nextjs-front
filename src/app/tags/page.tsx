import { PageHeader } from "@/components/layouts/page-header";
import { AppLink } from "@/components/ui/app-link";
import { allTags } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata/page";

const description =
  "Every topic tag used across research, labs, writeups and reference articles.";

export const metadata = pageMetadata({ title: "Tags", description, path: "/tags/" });

export default function TagsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Discover"
        title="Tags"
        lead={description}
        trail={[{ href: "/tags/", label: "Tags" }]}
      />
      <ul className="shell flex flex-wrap gap-2 pt-10">
        {allTags().map(([tag, count]) => (
          <li key={tag}>
            <AppLink
              href={`/tags/${tag}/`}
              className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border px-3 font-mono text-sm hover:border-accent"
            >
              #{tag}
              <span className="text-muted-foreground">{count}</span>
            </AppLink>
          </li>
        ))}
      </ul>
    </>
  );
}
