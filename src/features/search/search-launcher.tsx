"use client";

import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { InteractionLoader } from "@/components/performance/interaction-loader";

const load = () => import("./search-panel");

export function SearchLauncher({ fallback }: { fallback: ReactNode }) {
  return (
    <InteractionLoader
      load={load}
      label="Open search"
      icon={<Search aria-hidden />}
      fallback={fallback}
      className="min-h-11"
    />
  );
}
