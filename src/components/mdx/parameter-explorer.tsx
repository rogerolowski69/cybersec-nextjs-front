import { DeferredParameterCalculator } from "@/components/interactive/deferred-parameter-calculator";
import { denseParameters } from "@/lib/network";
import { BenchmarkTable } from "./tables";

const EXAMPLES = [
  [784, 128, 64, 10],
  [784, 512, 10],
  [784, 64, 64, 64, 10],
];

/** Static table for every reader; an interactive calculator once visible. */
export function ParameterExplorer() {
  return (
    <DeferredParameterCalculator>
      <BenchmarkTable
        caption="Trainable parameters, computed from the layer widths."
        columns={["Layer widths", "Parameters"]}
        rows={EXAMPLES.map((widths) => [
          widths.join(" → "),
          denseParameters(widths).total.toLocaleString("en-GB"),
        ])}
      />
    </DeferredParameterCalculator>
  );
}
