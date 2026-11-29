import {
  CircleAlert,
  FlaskConical,
  Info,
  Microscope,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import type { ReactNode } from "react";
import { AppLink } from "@/components/ui/app-link";
import type { Severity } from "@/lib/cvss";
import { Panel } from "./panel";

type Children = { children: ReactNode };

export function Callout({ title = "Note", children }: Children & { title?: string }) {
  return (
    <Panel title={title} tone="steel" icon={Info}>
      {children}
    </Panel>
  );
}

export function Warning({ title = "Warning", children }: Children & { title?: string }) {
  return (
    <Panel title={title} tone="caution" icon={TriangleAlert}>
      {children}
    </Panel>
  );
}

export function SecurityAdvisory({
  title,
  severity,
  scope,
  children,
}: Children & { title: string; severity: Severity; scope: string }) {
  return (
    <Panel title={`Advisory: ${title}`} tone="danger" icon={ShieldAlert}>
      <dl className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm">
        <div className="flex gap-2">
          <dt className="text-muted-foreground">Severity</dt>
          <dd>{severity}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-muted-foreground">Scope</dt>
          <dd>{scope}</dd>
        </div>
      </dl>
      {children}
    </Panel>
  );
}

export function EvidenceBlock({ source, children }: Children & { source: string }) {
  return (
    <Panel title="Evidence" tone="neutral" icon={Microscope}>
      {children}
      <p className="font-mono text-xs text-muted-foreground">Source: {source}</p>
    </Panel>
  );
}

export function Limitations({ children }: Children) {
  return (
    <Panel title="Limitations" tone="caution" icon={CircleAlert}>
      {children}
    </Panel>
  );
}

export function DemonstrationNotice() {
  return (
    <Panel title="Demonstration content" tone="accent" icon={FlaskConical}>
      <p>
        This article is example material written to show the publishing system. It
        describes methods and designs. It does not report completed research, measured
        results or real vulnerabilities.
      </p>
    </Panel>
  );
}

export function ResponsibleDisclosure({ children }: { children?: ReactNode }) {
  return (
    <Panel title="Responsible disclosure" tone="steel" icon={ShieldCheck}>
      {children ?? (
        <p>
          Test only systems you own or are authorised in writing to assess. Report
          problems privately to the owner first.
        </p>
      )}
      <p>
        <AppLink href="/security/" className="text-accent-strong underline">
          Read the disclosure policy
        </AppLink>
      </p>
    </Panel>
  );
}
