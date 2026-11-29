import { Card } from "@/components/ui/card";
import { StretchedLink } from "@/components/ui/stretched-link";
import { RESEARCH_DOMAINS } from "@/config/domains";
import { CATEGORY_LABELS } from "@/config/taxonomy";
import { documentsInCategory } from "@/lib/content";

export function DomainGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {RESEARCH_DOMAINS.map(({ category, summary, icon: Icon }) => {
        const count = documentsInCategory(category).length;
        const label = CATEGORY_LABELS[category];
        return (
          <li key={category} className="grid">
            <Card interactive={count > 0}>
              <Icon aria-hidden className="size-6 text-accent" />
              <h3 className="text-lg font-bold">
                {count > 0 ? (
                  <StretchedLink href={`/categories/${category}/`}>{label}</StretchedLink>
                ) : (
                  label
                )}
              </h3>
              <p className="text-sm text-muted-foreground">{summary}</p>
              <p className="mt-auto font-mono text-xs text-muted-foreground">
                {count === 0
                  ? "No publications yet"
                  : `${count} publication${count === 1 ? "" : "s"}`}
              </p>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
