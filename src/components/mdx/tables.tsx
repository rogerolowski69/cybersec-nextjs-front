import type { ComponentProps, ReactNode } from "react";
import { ScrollRegion } from "@/components/ui/scroll-region";

/** Wide tables scroll inside their own focusable box, not the whole page. */
export function ScrollableTable(props: ComponentProps<"table">) {
  return (
    <ScrollRegion label="Table">
      <table {...props} />
    </ScrollRegion>
  );
}

type Cell = string | number | null;

function DataTable({
  caption,
  columns,
  rows,
  empty,
}: {
  caption: ReactNode;
  columns: string[];
  rows: Cell[][];
  empty: string;
}) {
  return (
    <ScrollableTable>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([head, ...cells]) => (
          <tr key={String(head)}>
            <th scope="row">{head}</th>
            {cells.map((cell, index) => (
              <td key={columns[index + 1]}>
                {cell ?? <span className="text-muted-foreground">{empty}</span>}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </ScrollableTable>
  );
}

export function ComparisonTable(props: {
  caption: string;
  columns: string[];
  rows: string[][];
}) {
  return <DataTable {...props} empty="Not assessed" />;
}

export function BenchmarkTable(props: {
  caption: string;
  columns: string[];
  rows: Cell[][];
}) {
  return <DataTable {...props} empty="Not measured" />;
}

export function ExperimentResults({
  state,
  metrics,
}: {
  state: "not-run" | "measured";
  metrics: { name: string; definition: string; value?: string }[];
}) {
  return (
    <DataTable
      caption={
        state === "not-run"
          ? "Planned measurements. This experiment has not been run."
          : "Measured results."
      }
      columns={["Metric", "Definition", "Value"]}
      rows={metrics.map((metric) => [
        metric.name,
        metric.definition,
        metric.value ?? null,
      ])}
      empty="Not measured"
    />
  );
}

export function ThreatModel({
  caption,
  threats,
}: {
  caption: string;
  threats: { asset: string; threat: string; mitigation: string; residual: string }[];
}) {
  return (
    <DataTable
      caption={caption}
      columns={["Asset", "Threat", "Mitigation", "Residual risk"]}
      rows={threats.map((t) => [t.asset, t.threat, t.mitigation, t.residual])}
      empty="Not assessed"
    />
  );
}
