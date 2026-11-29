const MAX_WIDTH = 1_000_000;

export function parseLayers(description: string): number[] | undefined {
  const widths = description.split(",").map((part) => part.trim());
  if (widths.length < 2 || widths.some((part) => !/^\d+$/.test(part))) return undefined;
  const numbers = widths.map(Number);
  return numbers.every((n) => n >= 1 && n <= MAX_WIDTH) ? numbers : undefined;
}

/** Parameters of a fully connected network: (inputs + 1 bias) per output unit. */
export function denseParameters(widths: number[]) {
  const layers = widths.slice(1).map((outputs, index) => {
    const inputs = widths[index] as number;
    return { inputs, outputs, parameters: (inputs + 1) * outputs };
  });
  return { layers, total: layers.reduce((sum, layer) => sum + layer.parameters, 0) };
}
