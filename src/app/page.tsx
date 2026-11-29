import { Deferred } from "@/components/performance/deferred";
import { DocumentGrid } from "@/components/sections/document-card";
import { DomainGrid } from "@/components/sections/domain-grid";
import { Hero } from "@/components/sections/hero";
import { ProjectCard } from "@/components/sections/project-card";
import { Section } from "@/components/sections/section";
import { Workflow } from "@/components/sections/workflow";
import { site } from "@/config/site";
import { allDocuments, featured, inCollection } from "@/lib/content";
import { JsonLd } from "@/lib/metadata/json-ld";
import { pageMetadata } from "@/lib/metadata/page";

export const metadata = {
  ...pageMetadata({ title: site.name, description: site.description, path: "/" }),
  title: { absolute: `${site.name} — ${site.tagline}` },
};

export default function HomePage() {
  const research = featured("research", 3);
  const projects = featured("projects", 3);
  const ongoing = inCollection("projects").filter((p) => p.status === "in-progress");
  const latest = allDocuments()
    .filter((d) => ["research", "writeups", "labs"].includes(d.collection))
    .slice(0, 6);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.name,
          description: site.description,
          url: `${site.url}/`,
        }}
      />
      <Hero ongoing={ongoing} />
      <Section id="domains" eyebrow="Domains" title="Research domains">
        <DomainGrid />
      </Section>
      <Section
        id="featured-research"
        eyebrow="Selected"
        title="Featured research"
        more={{ href: "/research/", label: "All research" }}
      >
        <DocumentGrid documents={research} />
      </Section>
      <Deferred>
        <Section
          id="featured-projects"
          eyebrow="Engineering"
          title="Featured projects"
          more={{ href: "/projects/", label: "All projects" }}
        >
          <ul className="grid gap-4 lg:grid-cols-3">
            {projects.map((project) => (
              <li key={project.id} className="grid">
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </Section>
      </Deferred>
      <Section id="method" eyebrow="Method" title="From question to publication">
        <Workflow />
      </Section>
      <Deferred>
        <Section id="latest" eyebrow="Recent" title="Latest publications">
          <DocumentGrid documents={latest} />
        </Section>
      </Deferred>
    </>
  );
}
