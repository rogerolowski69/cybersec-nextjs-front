import { Menu, Search } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { PRIMARY_NAVIGATION } from "@/config/navigation";
import { site } from "@/config/site";
import { BrandMark } from "./brand-mark";
import { NavLink } from "./nav-link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95">
      <div className="shell flex min-h-16 items-center justify-between gap-4">
        <AppLink
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 font-heading text-lg font-extrabold tracking-tight"
        >
          <BrandMark className="size-7" />
          {site.name}
        </AppLink>
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-6">
            {PRIMARY_NAVIGATION.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <AppLink
            href="/knowledge/#search"
            className="inline-flex size-11 items-center justify-center rounded-md hover:text-accent-strong"
          >
            <Search aria-hidden className="size-5" />
            <span className="sr-only">Search</span>
          </AppLink>
          {/* A native disclosure, so the menu works without JavaScript. */}
          <details className="group lg:hidden">
            <summary className="inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-md [&::-webkit-details-marker]:hidden">
              <Menu aria-hidden className="size-5" />
              <span className="sr-only">Menu</span>
            </summary>
            <nav
              aria-label="Primary"
              className="absolute inset-x-0 top-full border-b border-border bg-background"
            >
              <ul className="shell grid grid-cols-2 gap-x-6 py-3">
                {PRIMARY_NAVIGATION.map((item) => (
                  <li key={item.href}>
                    <NavLink href={item.href} className="w-full">
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
