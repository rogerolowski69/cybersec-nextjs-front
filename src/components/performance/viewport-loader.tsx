"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { LazySlot } from "./lazy-slot";
import type { Loader } from "./use-lazy";

type Props = {
  load: Loader;
  /** Server-rendered content shown until, and without, JavaScript. */
  fallback: ReactNode;
  /** Utility classes that reserve the widget's space to avoid layout shift. */
  className: string;
};

export function ViewportLoader({ load, fallback, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {visible ? <LazySlot load={load} pending={fallback} /> : fallback}
    </div>
  );
}
