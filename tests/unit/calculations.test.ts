import { describe, expect, it } from "vitest";
import { cvssSeverity } from "../../src/lib/cvss.ts";
import { denseParameters, parseLayers } from "../../src/lib/network.ts";

describe("cvssSeverity", () => {
  it.each([
    [0, "none"],
    [0.1, "low"],
    [3.9, "low"],
    [4, "medium"],
    [6.9, "medium"],
    [7, "high"],
    [8.9, "high"],
    [9, "critical"],
    [10, "critical"],
  ])("rates %s as %s", (score, severity) => {
    expect(cvssSeverity(score)).toBe(severity);
  });

  it.each([-1, 10.1, 5.55, Number.NaN])("rejects %s", (score) => {
    expect(() => cvssSeverity(score)).toThrow(RangeError);
  });
});

describe("dense network sizing", () => {
  it("counts weights and biases per connection", () => {
    expect(denseParameters([784, 128, 10])).toEqual({
      layers: [
        { inputs: 784, outputs: 128, parameters: 100_480 },
        { inputs: 128, outputs: 10, parameters: 1290 },
      ],
      total: 101_770,
    });
  });

  it("parses a comma separated description", () => {
    expect(parseLayers(" 4, 8 ,2 ")).toEqual([4, 8, 2]);
  });

  it.each(["", "5", "4,0", "4,-1", "4,2.5", "4,abc", "4,,2", "1,2000000"])(
    "rejects %j",
    (input) => {
      expect(parseLayers(input)).toBeUndefined();
    },
  );
});
