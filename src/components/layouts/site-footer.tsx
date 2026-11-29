import { Rss } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { FOOTER_NAVIGATION } from "@/config/navigation";
import { site } from "@/config/site";
import { asset } from "@/lib/paths";

export function SiteFooter() {
  return (
    <footer className="mt-(--space-section) border-t border-border bg-elevated">
      <div className="shell flex flex-col gap-5 py-10 text-sm text-muted-foreground md:flex-row md:justify-between">
        <div className="max-w-md">
          <p className="font-heading text-base font-bold text-foreground">{site.name}</p>
          <p>{site.tagline}.</p>
          <p className="mt-2">No analytics, trackers or third-party requests.</p>
          <p className="mt-2">
            Articles and images:{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              rel="license noopener noreferrer"
              className="underline hover:text-foreground"
            >
              CC BY 4.0
            </a>
            . Code: MIT.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6">
            {FOOTER_NAVIGATION.map((item) => (
              <li key={item.href}>
                <AppLink
                  href={item.href}
                  className="inline-flex min-h-11 items-center hover:text-foreground"
                >
                  {item.label}
                </AppLink>
              </li>
            ))}
            <li>
              <a
                href={asset("/rss.xml")}
                className="inline-flex min-h-11 items-center gap-1.5 hover:text-foreground"
              >
                <Rss aria-hidden className="size-4" />
                RSS
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
