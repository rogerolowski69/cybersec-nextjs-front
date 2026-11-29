import type { ComponentProps } from "react";
import { AppLink } from "@/components/ui/app-link";
import { asset } from "@/lib/paths";

/** Routes Markdown links: pages through Next, files and anchors natively. */
export function ContentLink({ href = "", children, ...props }: ComponentProps<"a">) {
  const isPage = href.startsWith("/") && !/\.\w+(#.*)?$/.test(href);
  if (isPage) {
    return (
      <AppLink href={href} className={props.className}>
        {children}
      </AppLink>
    );
  }
  const external = href.startsWith("https:");
  return (
    <a
      {...props}
      href={href.startsWith("/") ? asset(href) : href}
      {...(external && { rel: "noopener noreferrer" })}
    >
      {children}
    </a>
  );
}
