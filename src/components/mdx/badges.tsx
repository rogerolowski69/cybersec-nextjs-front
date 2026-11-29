import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type Status } from "@/config/taxonomy";
import { cvssSeverity, type Severity } from "@/lib/cvss";
import { cn } from "@/lib/utils";

const SEVERITY_CLASS: Record<Severity, string> = {
  none: "text-(--severity-none) border-(--severity-none)",
  low: "text-(--severity-low) border-(--severity-low)",
  medium: "text-(--severity-medium) border-(--severity-medium)",
  high: "text-(--severity-high) border-(--severity-high)",
  critical: "text-(--severity-critical) border-(--severity-critical)",
};

export function CVSSBadge({
  score,
  version = "3.1",
  vector,
}: {
  score: number;
  version?: "3.1" | "4.0";
  vector?: string;
}) {
  const severity = cvssSeverity(score);
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Badge className={cn("bg-transparent font-bold", SEVERITY_CLASS[severity])}>
        CVSS {version}: {score.toFixed(1)} {severity}
      </Badge>
      {vector && <code className="break-all">{vector}</code>}
    </span>
  );
}

export function ResearchStatus({ status }: { status: Status }) {
  return (
    <Badge variant={status === "complete" ? "steel" : "accent"}>
      <span className="sr-only">Status: </span>
      {STATUS_LABELS[status]}
    </Badge>
  );
}

export function TechnologyBadge({ name }: { name: string }) {
  return <Badge>{name}</Badge>;
}
