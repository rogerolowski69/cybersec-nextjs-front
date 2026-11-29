/** Display equations can overflow on narrow screens, so they must be focusable. */
function visit(node) {
  if (node.tagName === "math" && node.properties?.display === "block") {
    node.properties.tabIndex = 0;
  }
  for (const child of node.children ?? []) visit(child);
}

export default function rehypeFocusableMath() {
  return (tree) => visit(tree);
}
