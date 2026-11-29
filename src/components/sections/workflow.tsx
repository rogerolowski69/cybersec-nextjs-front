import { ArchitectureDiagram } from "@/components/mdx/diagrams";

const STAGES = [
  {
    id: "research",
    label: "Research",
    detail: "Survey prior work and state the question.",
  },
  {
    id: "threat",
    label: "Threat modeling",
    detail: "Name assets, adversaries and boundaries.",
  },
  {
    id: "experiment",
    label: "Experimentation",
    detail: "Design a controlled, repeatable test.",
  },
  {
    id: "implement",
    label: "Implementation",
    detail: "Build the smallest system that answers it.",
  },
  {
    id: "test",
    label: "Testing",
    detail: "Verify behaviour and try to disprove results.",
  },
  {
    id: "document",
    label: "Documentation",
    detail: "Record method, evidence and limitations.",
  },
  { id: "publish", label: "Publication", detail: "Disclose responsibly, then publish." },
];

// Two rows: left to right, then back, so the flow reads as one path.
const NODES = STAGES.map((stage, index) => ({
  id: stage.id,
  label: stage.label,
  column: index < 4 ? index : 7 - index,
  row: index < 4 ? 0 : 1,
}));

const EDGES = STAGES.slice(1).map((stage, index) => ({
  from: STAGES[index]?.id ?? "",
  to: stage.id,
}));

export function Workflow() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[3fr_2fr]">
      <ArchitectureDiagram title="Research workflow" nodes={NODES} edges={EDGES} />
      <ol className="flex flex-col gap-2 text-sm">
        {STAGES.map((stage, index) => (
          <li key={stage.id} className="flex gap-3">
            <span aria-hidden className="font-mono text-accent">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>
              <strong>{stage.label}.</strong>{" "}
              <span className="text-muted-foreground">{stage.detail}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
