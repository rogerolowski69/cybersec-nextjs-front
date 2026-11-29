import { ScrollRegion } from "@/components/ui/scroll-region";
import { findDiagram } from "@/lib/content";
import { asset } from "@/lib/paths";
import { Pre } from "./blocks";

export type DiagramNode = { id: string; label: string; column: number; row: number };
export type DiagramEdge = { from: string; to: string; label?: string };

const WIDTH = 150;
const HEIGHT = 48;
const GAP_X = 46;
const GAP_Y = 30;

/** Boxes-and-arrows SVG laid out on a grid, with the same facts as a list. */
export function ArchitectureDiagram({
  title,
  nodes,
  edges,
}: {
  title: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const x = (node: DiagramNode) => node.column * (WIDTH + GAP_X) + 2;
  const y = (node: DiagramNode) => node.row * (HEIGHT + GAP_Y) + 2;
  const width = Math.max(...nodes.map(x)) + WIDTH + 2;
  const height = Math.max(...nodes.map(y)) + HEIGHT + 2;
  const marker = `arrow-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const resolve = (id: string): DiagramNode => {
    const node = byId.get(id);
    if (!node) throw new Error(`diagram "${title}": unknown node "${id}"`);
    return node;
  };

  return (
    <figure className="min-w-0">
      <ScrollRegion
        label={`${title} diagram`}
        className="blueprint rounded-md border border-border bg-background p-4"
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          className="mx-auto h-auto max-w-full min-w-[34rem]"
          role="img"
          aria-label={`${title}. Connections are listed below the diagram.`}
        >
          <defs>
            <marker
              id={marker}
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0 0L8 4L0 8z" className="fill-accent" />
            </marker>
          </defs>
          {edges.map((edge) => {
            const a = resolve(edge.from);
            const b = resolve(edge.to);
            const vertical = a.column === b.column;
            const forward = vertical ? b.row > a.row : b.column > a.column;
            const start = vertical
              ? [x(a) + WIDTH / 2, y(a) + (forward ? HEIGHT : 0)]
              : [x(a) + (forward ? WIDTH : 0), y(a) + HEIGHT / 2];
            const end = vertical
              ? [x(b) + WIDTH / 2, y(b) + (forward ? 0 : HEIGHT)]
              : [x(b) + (forward ? 0 : WIDTH), y(b) + HEIGHT / 2];
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={start[0]}
                y1={start[1]}
                x2={end[0]}
                y2={end[1]}
                className="stroke-accent"
                strokeWidth="1.5"
                markerEnd={`url(#${marker})`}
              />
            );
          })}
          {nodes.map((node) => (
            <g key={node.id}>
              <rect
                x={x(node)}
                y={y(node)}
                width={WIDTH}
                height={HEIGHT}
                rx="5"
                className="fill-elevated stroke-border-strong"
              />
              <text
                x={x(node) + WIDTH / 2}
                y={y(node) + HEIGHT / 2}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-foreground font-mono text-[12px]"
              >
                {node.label}
              </text>
            </g>
          ))}
        </svg>
      </ScrollRegion>
      <figcaption>
        <details>
          <summary className="cursor-pointer">{title}: text description</summary>
          <ul>
            {edges.map((edge) => (
              <li key={`${edge.from}-${edge.to}`}>
                {resolve(edge.from).label} leads to {resolve(edge.to).label}
                {edge.label ? ` (${edge.label})` : ""}.
              </li>
            ))}
          </ul>
        </details>
      </figcaption>
    </figure>
  );
}

/** A Mermaid diagram rendered to SVG ahead of time (pnpm diagrams). */
export function MermaidDiagram({
  name,
  title,
  description,
}: {
  name: string;
  title: string;
  description: string;
}) {
  const diagram = findDiagram(name);
  if (!diagram) throw new Error(`unknown diagram "${name}"`);
  return (
    <figure>
      <ScrollRegion
        label={`${title} diagram`}
        className="rounded-md border border-border bg-elevated p-4"
      >
        {/* biome-ignore lint/performance/noImgElement: static SVG needs no image optimiser, which a static export lacks. */}
        <img
          src={asset(`/diagrams/${name}.svg`)}
          alt={description}
          width={diagram.width}
          height={diagram.height}
          loading="lazy"
          // Natural size on phones, scrolling sideways, so labels stay legible.
          className="mx-auto h-auto max-w-none md:max-w-full"
        />
      </ScrollRegion>
      <figcaption>
        <details>
          <summary className="cursor-pointer">{title}: diagram source</summary>
          <Pre>
            <code>{diagram.source}</code>
          </Pre>
        </details>
      </figcaption>
    </figure>
  );
}

export function ImageComparison({
  label,
  images,
}: {
  label: string;
  images: { src: string; alt: string; caption: string; width: number; height: number }[];
}) {
  return (
    <figure>
      <div className="grid gap-4 sm:grid-cols-2">
        {images.map((image) => (
          <figure key={image.src}>
            {/* biome-ignore lint/performance/noImgElement: static file with explicit dimensions. */}
            <img
              src={asset(image.src)}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading="lazy"
              className="h-auto w-full rounded-md border border-border"
            />
            <figcaption>{image.caption}</figcaption>
          </figure>
        ))}
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  );
}
