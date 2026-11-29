"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/** False in server output and during hydration, true afterwards. */
export const useHydrated = (): boolean =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
