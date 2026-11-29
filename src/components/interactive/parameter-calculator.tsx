"use client";

import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { denseParameters, parseLayers } from "@/lib/network";

export default function ParameterCalculator() {
  const id = useId();
  const [value, setValue] = useState("784,128,64,10");
  const widths = parseLayers(value);
  const result = widths ? denseParameters(widths) : undefined;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-elevated p-4">
      <label htmlFor={id} className="font-bold">
        Layer widths, input first
      </label>
      <Input
        id={id}
        inputMode="numeric"
        className="font-mono"
        value={value}
        aria-invalid={!result}
        aria-describedby={`${id}-result`}
        onChange={(event) => setValue(event.target.value)}
      />
      <output id={`${id}-result`} htmlFor={id} className="font-mono text-sm">
        {result
          ? `${result.total.toLocaleString("en-GB")} trainable parameters across ${result.layers.length} layers`
          : "Enter at least two positive whole numbers separated by commas."}
      </output>
    </div>
  );
}
