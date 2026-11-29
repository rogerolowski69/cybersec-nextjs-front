/** Structured data. Not executable, so the script policy does not apply to it. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Escaping "<" keeps any string value from closing the element early.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON built from trusted content, with "<" escaped above.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
