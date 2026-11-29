/**
 * Renders content/diagrams/*.mmd to public/diagrams/*.svg with Mermaid in a
 * headless browser, so readers download an image instead of a diagram library.
 * The SVG output is committed; run this after editing a .mmd file.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { sourceDigest } from "../src/lib/content/diagrams.ts";

const sources = readdirSync("content/diagrams").filter((file) => file.endsWith(".mmd"));
mkdirSync("public/diagrams", { recursive: true });

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent("<!doctype html><body></body>");
  await page.addScriptTag({ path: "node_modules/mermaid/dist/mermaid.min.js" });

  for (const file of sources) {
    const name = file.slice(0, -4);
    const source = readFileSync(`content/diagrams/${file}`, "utf8");
    const svg = await page.evaluate(
      async ({ id, text }) => {
        type Mermaid = {
          initialize: (config: object) => void;
          render: (id: string, text: string) => Promise<{ svg: string }>;
        };
        const { mermaid } = window as unknown as { mermaid: Mermaid };
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          deterministicIds: true,
          // Plain SVG text renders inside <img>; HTML labels do not reliably.
          htmlLabels: false,
          flowchart: { htmlLabels: false },
          fontFamily: "ui-monospace, monospace",
          themeVariables: {
            darkMode: true,
            background: "#12161c",
            primaryColor: "#181d25",
            primaryTextColor: "#e7e9ee",
            primaryBorderColor: "#6b778a",
            secondaryColor: "#181d25",
            tertiaryColor: "#0e1116",
            lineColor: "#ee8a43",
            textColor: "#e7e9ee",
            edgeLabelBackground: "#12161c",
            clusterBkg: "#0e1116",
            clusterBorder: "#4a5464",
            actorBkg: "#181d25",
            actorBorder: "#6b778a",
            actorTextColor: "#e7e9ee",
            actorLineColor: "#4a5464",
            signalColor: "#ee8a43",
            signalTextColor: "#e7e9ee",
          },
        });
        const rendered = await mermaid.render(id, text);
        const host = document.createElement("div");
        host.innerHTML = rendered.svg;
        const element = host.querySelector("svg") as SVGSVGElement;
        const [, , width = 0, height = 0] = (element.getAttribute("viewBox") ?? "")
          .split(" ")
          .map(Number);
        element.setAttribute("width", String(Math.ceil(width)));
        element.setAttribute("height", String(Math.ceil(height)));
        element.removeAttribute("style");
        return new XMLSerializer().serializeToString(element);
      },
      { id: `d-${name}`, text: source },
    );
    if (svg.includes("<foreignObject") || svg.includes("<script")) {
      throw new Error(`${file}: unexpected foreignObject or script in output`);
    }
    const stamped = svg.replace("<svg ", `<svg data-source="${sourceDigest(source)}" `);
    writeFileSync(`public/diagrams/${name}.svg`, `${stamped}\n`);
    console.log(`rendered ${name}.svg (${stamped.length} bytes)`);
  }
} finally {
  await browser.close();
}
