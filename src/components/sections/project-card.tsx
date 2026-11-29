import { ExternalLink } from "lucide-react";
import { ResearchStatus, TechnologyBadge } from "@/components/mdx/badges";
import { AppLink } from "@/components/ui/app-link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { DocumentMeta } from "@/lib/content/types";

export function ProjectCard({
  project,
  headingLevel: Heading = "h3",
}: {
  project: DocumentMeta;
  headingLevel?: "h2" | "h3";
}) {
  const facts = [
    ["Problem", project.problem],
    ["Architecture", project.architecture],
  ] as const;
  return (
    <Card>
      <div className="flex flex-wrap gap-2">
        <ResearchStatus status={project.status} />
        {project.demonstration && project.status !== "demonstration" && (
          <Badge>Demonstration</Badge>
        )}
      </div>
      <Heading className="text-xl font-bold">
        <AppLink href={project.href} className="hover:text-accent-strong">
          {project.title}
        </AppLink>
      </Heading>
      <dl className="flex flex-col gap-3 text-sm">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {term}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div>
          <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            Research objectives
          </dt>
          <dd>
            <ul className="list-disc pl-5">
              {project.objectives?.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
      <ul aria-label="Technologies" className="flex flex-wrap gap-1.5">
        {project.technologies.map((name) => (
          <li key={name}>
            <TechnologyBadge name={name} />
          </li>
        ))}
      </ul>
      <p className="mt-auto pt-2 text-sm">
        {project.repositoryUrl ? (
          <a
            href={project.repositoryUrl}
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-accent-strong underline"
          >
            Repository
            <ExternalLink aria-hidden className="size-3.5" />
          </a>
        ) : (
          <span className="text-muted-foreground">No public repository.</span>
        )}
      </p>
    </Card>
  );
}
