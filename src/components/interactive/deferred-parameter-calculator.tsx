"use client";

import type { ReactNode } from "react";
import { ViewportLoader } from "@/components/performance/viewport-loader";

const load = () => import("./parameter-calculator");

export function DeferredParameterCalculator({ children }: { children: ReactNode }) {
  return <ViewportLoader load={load} fallback={children} className="min-h-44" />;
}
