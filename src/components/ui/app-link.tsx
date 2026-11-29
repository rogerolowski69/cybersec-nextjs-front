import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * Internal link without viewport prefetching: pages are static and cheap to
 * load on demand, and prefetching every listed article inflates transfer.
 */
export function AppLink(props: ComponentProps<typeof Link>) {
  return <Link prefetch={false} {...props} />;
}
