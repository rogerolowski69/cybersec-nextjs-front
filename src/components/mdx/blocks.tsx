import { File as FileIcon, Folder, SquareTerminal } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

/** Highlighted at build time. Focusable so keyboard users can scroll it. */
export function Pre(props: ComponentProps<"pre">) {
  // biome-ignore lint/a11y/noNoninteractiveTabindex: long lines scroll; keyboards need focus.
  return <pre {...props} tabIndex={0} />;
}

export function CodeBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure>
      <figcaption className="mb-2 font-mono">{title}</figcaption>
      {children}
    </figure>
  );
}

export function TerminalBlock({
  title = "Terminal",
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <figure className="rounded-md border border-border-strong bg-elevated p-2">
      <figcaption className="!mt-0 flex items-center gap-2 px-2 py-1 font-mono">
        <SquareTerminal aria-hidden className="size-4" />
        {title}
      </figcaption>
      {children}
    </figure>
  );
}

export function CollapsibleSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <details className="rounded-md border border-border bg-elevated p-4">
      <summary className="cursor-pointer font-bold">{title}</summary>
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </details>
  );
}

export type FileNode = { name: string; note?: string; children?: FileNode[] };

function Tree({ nodes }: { nodes: FileNode[] }) {
  return (
    <ul className="!list-none !pl-4 font-mono text-sm">
      {nodes.map((node) => {
        const Icon = node.children ? Folder : FileIcon;
        return (
          <li key={node.name}>
            <span className="inline-flex flex-wrap items-center gap-2">
              <Icon aria-hidden className="size-3.5 text-accent" />
              {node.name}
              {node.note && (
                <span className="font-sans text-muted-foreground">— {node.note}</span>
              )}
            </span>
            {node.children && <Tree nodes={node.children} />}
          </li>
        );
      })}
    </ul>
  );
}

export function FileTree({ label, nodes }: { label: string; nodes: FileNode[] }) {
  return (
    <figure className="rounded-md border border-border bg-elevated py-3 pr-3">
      <Tree nodes={nodes} />
      <figcaption className="pl-4">{label}</figcaption>
    </figure>
  );
}

export function MathExpression({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <figure>
      {children}
      <figcaption>{label}</figcaption>
    </figure>
  );
}

export type TimelineEntry = { date: string; title: string; description: string };

export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol className="!list-none border-l border-border-strong !pl-0">
      {entries.map((entry) => (
        <li key={`${entry.date}-${entry.title}`} className="relative pb-5 pl-6">
          <span
            aria-hidden
            className="absolute top-2 -left-[5px] size-2.5 rotate-45 bg-accent"
          />
          <p className="font-mono text-xs text-muted-foreground">{entry.date}</p>
          <p className="font-bold">{entry.title}</p>
          <p className="text-muted-foreground">{entry.description}</p>
        </li>
      ))}
    </ol>
  );
}

export function ReferenceList({ items }: { items: { title: string; url: string }[] }) {
  return (
    <ol>
      {items.map((item) => (
        <li key={item.url}>
          <a href={item.url} rel="noopener noreferrer" className="break-words">
            {item.title}
          </a>
        </li>
      ))}
    </ol>
  );
}
