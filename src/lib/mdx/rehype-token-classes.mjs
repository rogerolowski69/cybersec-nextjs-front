/**
 * Converts the highlighter's inline colour styles into classes so the site can
 * ship `style-src 'self'` without 'unsafe-inline'. Plain .mjs because the MDX
 * loader imports plugins by path at build time.
 */
const CLASS_FOR = new Map([
  ["font-style:italic", "tk-italic"],
  ["font-weight:bold", "tk-bold"],
  ["text-decoration:underline", "tk-underline"],
]);

const COLOUR = /^color:var\(--shiki-([a-z0-9-]+)\)$/;

function classFor(declaration) {
  const compact = declaration.replace(/\s+/g, "");
  const colour = COLOUR.exec(compact);
  const name = colour ? `tk-${colour[1]}` : CLASS_FOR.get(compact);
  if (!name) {
    throw new Error(`unsupported inline style in content: "${declaration.trim()}"`);
  }
  return name;
}

function visit(node) {
  const style = node.properties?.style;
  if (typeof style === "string") {
    const classes = style
      .split(";")
      .filter((declaration) => declaration.trim())
      .map(classFor);
    delete node.properties.style;
    const existing = [node.properties.className ?? []].flat();
    if (classes.length > 0) node.properties.className = [...existing, ...classes];
  }
  for (const child of node.children ?? []) visit(child);
}

export default function rehypeTokenClasses() {
  return (tree) => visit(tree);
}
