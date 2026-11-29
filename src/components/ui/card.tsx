import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** `interactive` cards expect one stretched link (see StretchedLink). */
export function Card({
  className,
  interactive = false,
  ...props
}: ComponentProps<"article"> & { interactive?: boolean }) {
  return (
    <article
      className={cn(
        "relative flex flex-col gap-3 rounded-lg border border-border bg-elevated p-5 shadow-(--shadow-raised)",
        interactive &&
          "transition-colors duration-(--duration-base) focus-within:border-accent hover:border-accent/70",
        className,
      )}
      {...props}
    />
  );
}
