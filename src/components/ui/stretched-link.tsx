import type { ReactNode } from "react";
import { AppLink } from "./app-link";

/** Makes a whole card clickable while keeping one descriptive link. */
export function StretchedLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <AppLink
      href={href}
      className="after:absolute after:inset-0 hover:text-accent-strong"
    >
      {children}
    </AppLink>
  );
}
