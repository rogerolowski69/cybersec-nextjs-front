"use client";

import { type ComponentType, lazy, useMemo } from "react";

export type Loader = () => Promise<{ default: ComponentType }>;

/** `load` must be a stable module-level function. */
export const useLazy = (load: Loader) => useMemo(() => lazy(load), [load]);
