/** Anvil glyph with a spark. Decorative; the brand name sits beside it. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path
        d="M2 13h6v-1h21v4c-4 .5-6 2-6.500 4h-1.5l1 4h3v3H10v-3h3l1-4h-1c-1-3.500-5-5-11-5z"
        className="fill-foreground"
      />
      <path
        d="M19 2l1.4 3.600L24 7l-3.600 1.400L19 12l-1.400-3.600L14 7l3.600-1.400z"
        className="fill-accent"
      />
    </svg>
  );
}
