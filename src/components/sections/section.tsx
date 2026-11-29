import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { AppLink } from "@/components/ui/app-link";

export function Section({
  id,
  eyebrow,
  title,
  more,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  more?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="shell pt-(--space-section)">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={id} className="text-2xl font-extrabold tracking-tight md:text-3xl">
            {title}
          </h2>
        </div>
        {more && (
          <AppLink
            href={more.href}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-accent-strong"
          >
            {more.label}
            <ArrowRight aria-hidden className="size-4" />
          </AppLink>
        )}
      </div>
      {children}
    </section>
  );
}
