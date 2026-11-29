import type { Heading } from "@/lib/content/parse";
import { cn } from "@/lib/utils";

export function TableOfContents({ headings }: { headings: Heading[] }) {
  if (headings.length === 0) return null;
  return (
    // First on small screens, a sticky sidebar on wide ones.
    <nav
      aria-label="Table of contents"
      className="order-first text-sm lg:sticky lg:top-24 lg:order-none lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto"
    >
      <p className="eyebrow mb-2">On this page</p>
      <ol className="border-l border-border">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className={cn(
                "block py-1 pl-3 text-muted-foreground hover:text-foreground",
                heading.depth === 3 && "pl-6",
              )}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
