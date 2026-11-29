import type { ReactNode } from "react";

/**
 * Lets the browser skip rendering work for off-screen static content. The HTML
 * stays complete, searchable and readable without JavaScript.
 */
export function Deferred({ children }: { children: ReactNode }) {
  return <div className="deferred-paint">{children}</div>;
}
