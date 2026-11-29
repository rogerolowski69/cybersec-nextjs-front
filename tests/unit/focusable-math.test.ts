import { describe, expect, it } from "vitest";
import rehypeFocusableMath from "../../src/lib/mdx/rehype-focusable-math.mjs";

const math = (display?: string) => ({
  type: "element",
  tagName: "math",
  properties: display ? { display } : {},
  children: [],
});

describe("rehypeFocusableMath", () => {
  it("lets keyboards reach display equations, which may scroll", () => {
    const block = math("block");
    rehypeFocusableMath()({ type: "root", children: [block] });
    expect(block.properties).toEqual({ display: "block", tabIndex: 0 });
  });

  it("leaves inline maths out of the tab order", () => {
    const inline = math();
    rehypeFocusableMath()({ type: "root", children: [inline] });
    expect(inline.properties).toEqual({});
  });
});
