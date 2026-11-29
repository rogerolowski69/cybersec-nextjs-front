import { describe, expect, it } from "vitest";
import rehypeTokenClasses from "../../src/lib/mdx/rehype-token-classes.mjs";

const element = (style: string, className?: string[]) => ({
  type: "element",
  tagName: "span",
  properties: className ? { style, className } : { style },
  children: [],
});

const run = (node: object) => {
  const tree = { type: "root", children: [node] };
  rehypeTokenClasses()(tree);
  return node as ReturnType<typeof element>;
};

describe("rehypeTokenClasses", () => {
  it("replaces highlighter styles with classes", () => {
    const node = run(
      element("color:var(--shiki-token-keyword);font-style:italic", ["line"]),
    );
    expect(node.properties).toEqual({
      className: ["line", "tk-token-keyword", "tk-italic"],
    });
  });

  it("maps the default foreground", () => {
    expect(run(element("color: var(--shiki-foreground)")).properties).toEqual({
      className: ["tk-foreground"],
    });
  });

  it("fails the build on a style it cannot express as a class", () => {
    expect(() => run(element("color:#ff0000"))).toThrow(/inline style/);
  });
});
