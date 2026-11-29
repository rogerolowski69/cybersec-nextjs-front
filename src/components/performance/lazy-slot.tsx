"use client";

import { Suspense } from "react";
import { ClientErrorBoundary } from "./client-error-boundary";
import { type Loader, useLazy } from "./use-lazy";

export function LazySlot({ load, pending }: { load: Loader; pending: React.ReactNode }) {
  const Loaded = useLazy(load);
  return (
    <ClientErrorBoundary
      fallback={
        <p role="alert">This optional feature failed to load. Reload to try again.</p>
      }
    >
      <Suspense fallback={pending}>
        <Loaded />
      </Suspense>
    </ClientErrorBoundary>
  );
}
