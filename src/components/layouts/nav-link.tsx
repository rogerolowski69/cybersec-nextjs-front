"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AppLink } from "@/components/ui/app-link";

const BASE =
  "inline-flex min-h-11 items-center border-b-2 border-transparent text-sm font-bold text-muted-foreground hover:text-foreground aria-[current=page]:border-accent aria-[current=page]:text-foreground";

export function NavLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const current = usePathname().startsWith(href);
  return (
    <AppLink
      href={href}
      aria-current={current ? "page" : undefined}
      // Plain concatenation: a class merger would ship on every page.
      className={`${BASE} ${className ?? ""}`}
      // Closes the mobile disclosure menu after a client-side navigation.
      onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
    >
      {children}
    </AppLink>
  );
}
