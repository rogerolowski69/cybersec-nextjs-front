import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/layouts/page-header";
import { Section } from "@/components/sections/section";
import { Card } from "@/components/ui/card";
import { TOOLBOX } from "@/config/tools";
import { pageMetadata } from "@/lib/metadata/page";

const description =
  "Open tools used in the kinds of security and engineering work described here.";

export const metadata = pageMetadata({ title: "Toolbox", description, path: "/tools/" });

export default function ToolsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Tools"
        title="Security and engineering toolbox"
        lead={description}
        trail={[{ href: "/tools/", label: "Tools" }]}
      />
      {TOOLBOX.map(({ group, tools }, index) => (
        <Section key={group} id={`group-${index}`} eyebrow="Toolbox" title={group}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <li key={tool.name} className="grid">
                <Card interactive>
                  <h3 className="text-lg font-bold">
                    <a
                      href={tool.url}
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 after:absolute after:inset-0 hover:text-accent-strong"
                    >
                      {tool.name}
                      <ExternalLink aria-hidden className="size-3.5" />
                    </a>
                  </h3>
                  <p className="text-sm text-muted-foreground">{tool.use}</p>
                </Card>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </>
  );
}
