import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const TONES = {
  neutral: "border-border-strong",
  accent: "border-accent",
  steel: "border-secondary",
  danger: "border-(--severity-critical)",
  caution: "border-(--severity-medium)",
} as const;

export type Tone = keyof typeof TONES;

/** Shared frame for labelled asides in publications. */
export function Panel({
  title,
  tone = "neutral",
  icon: Icon,
  children,
}: {
  title: string;
  tone?: Tone;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <aside
      aria-label={title}
      className={cn("rounded-md border border-l-4 bg-elevated p-4", TONES[tone])}
    >
      <p className="flex items-center gap-2 font-bold">
        <Icon aria-hidden className="size-4 shrink-0" />
        {title}
      </p>
      <div className="mt-2 flex flex-col gap-3 text-[0.95rem]">{children}</div>
    </aside>
  );
}
