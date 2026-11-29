import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// The manifest is generated; these components need only the diagram lookup.
vi.mock("@/lib/content", () => ({
  findDiagram: (name: string) =>
    name === "known" ? { source: "flowchart LR", width: 10, height: 20 } : undefined,
}));

const { CVSSBadge } = await import("@/components/mdx/badges");
const { ArchitectureDiagram, MermaidDiagram } = await import("@/components/mdx/diagrams");
const { ContentLink } = await import("@/components/mdx/content-link");
const { ExperimentResults } = await import("@/components/mdx/tables");
const { JsonLd } = await import("@/lib/metadata/json-ld");

const html = renderToStaticMarkup;

describe("publishing components", () => {
  it("states CVSS severity in words, not colour alone", () => {
    expect(html(<CVSSBadge score={9.8} />)).toContain("CVSS 3.1: 9.8 critical");
  });

  it("never presents a missing result as a value", () => {
    const markup = html(
      <ExperimentResults state="not-run" metrics={[{ name: "n", definition: "d" }]} />,
    );
    expect(markup).toContain("has not been run");
    expect(markup).toContain("Not measured");
  });

  it("describes architecture diagrams in text", () => {
    const markup = html(
      <ArchitectureDiagram
        title="Flow"
        nodes={[
          { id: "a", label: "Alpha", column: 0, row: 0 },
          { id: "b", label: "Beta", column: 1, row: 0 },
        ]}
        edges={[{ from: "a", to: "b", label: "tls" }]}
      />,
    );
    expect(markup).toContain("Alpha leads to Beta (tls).");
  });

  it("fails the build on a diagram that references nothing", () => {
    expect(() =>
      html(<ArchitectureDiagram title="x" nodes={[]} edges={[{ from: "a", to: "b" }]} />),
    ).toThrow(/unknown node/);
    expect(() => html(<MermaidDiagram name="nope" title="t" description="d" />)).toThrow(
      /unknown diagram/,
    );
  });

  it("gives rendered diagrams alternative text, dimensions and source", () => {
    const markup = html(<MermaidDiagram name="known" title="T" description="Alt text" />);
    expect(markup).toContain('alt="Alt text"');
    expect(markup).toContain('width="10" height="20"');
    expect(markup).toContain("flowchart LR");
  });

  it("protects external links and keeps anchors native", () => {
    expect(html(<ContentLink href="https://example.org">x</ContentLink>)).toContain(
      'rel="noopener noreferrer"',
    );
    expect(html(<ContentLink href="#a">x</ContentLink>)).toBe('<a href="#a">x</a>');
  });

  it("cannot be broken out of by structured data", () => {
    const markup = html(<JsonLd data={{ name: "</script><script>alert(1)</script>" }} />);
    expect(markup.match(/<\/script>/g)).toHaveLength(1);
  });
});
