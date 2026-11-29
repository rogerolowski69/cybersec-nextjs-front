import type { ReactNode } from "react";

/**
 * A box that may scroll sideways. Keyboard users can only scroll it if it takes
 * focus (WCAG 2.1.1; axe rule scrollable-region-focusable), which the lint rule
 * below does not account for.
 */
export function ScrollRegion({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: not a form control group, so fieldset is wrong.
    <div
      role="group"
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: required to scroll by keyboard.
      tabIndex={0}
      className={className ? `overflow-x-auto ${className}` : "overflow-x-auto"}
    >
      {children}
    </div>
  );
}
