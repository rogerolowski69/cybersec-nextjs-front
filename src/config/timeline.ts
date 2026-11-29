import type { TimelineEntry } from "@/components/mdx/blocks";

/** Newest first. Add only events that happened, or mark them "Planned". */
export const TIMELINE: TimelineEntry[] = [
  {
    date: "Planned",
    title: "First measured experiment",
    description:
      "Run one of the described evaluation designs and publish the data, configuration and limitations.",
  },
  {
    date: "2026-11-28",
    title: "Publishing system and laboratory site built",
    description:
      "Typed MDX pipeline, static search, security headers and automated tests, with clearly labelled demonstration articles.",
  },
];
