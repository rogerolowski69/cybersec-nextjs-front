import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";

export function PageHeader({
  eyebrow,
  title,
  lead,
  trail,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  trail: Crumb[];
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-border">
      <div className="shell flex flex-col gap-3 py-8 md:py-12">
        <Breadcrumbs trail={trail} />
        <p className="eyebrow mt-3">{eyebrow}</p>
        <h1 className="max-w-4xl text-3xl font-extrabold tracking-tight md:text-5xl">
          {title}
        </h1>
        <p className="max-w-3xl text-lg text-muted-foreground">{lead}</p>
        {children}
      </div>
    </header>
  );
}
