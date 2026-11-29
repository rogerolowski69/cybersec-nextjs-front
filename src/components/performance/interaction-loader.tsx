"use client";

import { type ReactNode, useState } from "react";
import { LazySlot } from "./lazy-slot";
import { useHydrated } from "./use-client";
import type { Loader } from "./use-lazy";

type Props = {
  load: Loader;
  label: string;
  icon?: ReactNode;
  /** Server-rendered text that stays if scripts never run. */
  fallback: ReactNode;
  className: string;
};

/** Downloads a feature only when the reader asks for it. */
export function InteractionLoader({ load, label, icon, fallback, className }: Props) {
  const [requested, setRequested] = useState(false);
  // A button that cannot work is never rendered: the fallback shows instead.
  const hydrated = useHydrated();

  return (
    <div className={className}>
      {requested ? (
        <LazySlot load={load} pending={<p role="status">Loading…</p>} />
      ) : !hydrated ? (
        fallback
      ) : (
        // A native button: the styled component would add a class merger to the bundle.
        <button
          type="button"
          onClick={() => setRequested(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-5 text-sm font-bold text-accent-foreground hover:bg-accent-strong [&_svg]:size-4"
        >
          {icon}
          {label}
        </button>
      )}
    </div>
  );
}
