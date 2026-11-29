import { AppLink } from "@/components/ui/app-link";
import { absoluteUrl } from "@/config/site";
import { JsonLd } from "@/lib/metadata/json-ld";

export type Crumb = { href: string; label: string };

/** `trail` ends with the current page. */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const items = [{ href: "/", label: "Home" }, ...trail];
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.label,
            item: absoluteUrl(item.href),
          })),
        }}
      />
      <ol className="flex flex-wrap items-center gap-x-2">
        {items.map((item, index) => (
          <li key={item.href} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden>/</span>}
            {index === items.length - 1 ? (
              <span aria-current="page" className="py-1 text-foreground">
                {item.label}
              </span>
            ) : (
              <AppLink
                href={item.href}
                className="inline-block py-1 hover:text-foreground"
              >
                {item.label}
              </AppLink>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
