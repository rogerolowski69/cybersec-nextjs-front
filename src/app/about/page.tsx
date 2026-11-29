import { PageHeader } from "@/components/layouts/page-header";
import { AppLink } from "@/components/ui/app-link";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/metadata/page";

const description =
  "What this laboratory studies, how it works and what it will not claim.";

export const metadata = pageMetadata({ title: "About", description, path: "/about/" });

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Technical biography"
        lead={description}
        trail={[{ href: "/about/", label: "About" }]}
      />
      <div className="shell pt-10">
        <div className="prose-forge">
          <p>
            {site.name} is the research publication and engineering laboratory of{" "}
            {site.author}. It brings security work, machine learning and systems
            engineering into one place, so that a claim can be traced to a method, and a
            method to working software.
          </p>
          <h2 id="focus">Areas of focus</h2>
          <ul>
            <li>
              Offensive and defensive security, malware analysis and digital forensics.
            </li>
            <li>Linux kernel and firmware security, including fuzzing method.</li>
            <li>Machine learning for security and adversarial evaluation of models.</li>
            <li>
              Applied cryptography, privacy engineering and distributed ledger research.
            </li>
            <li>
              Secure distributed systems and DevSecOps in Python, Rust and TypeScript.
            </li>
          </ul>
          <h2 id="principles">Working principles</h2>
          <ul>
            <li>
              Authorisation comes first. Testing happens on owned or explicitly permitted
              systems.
            </li>
            <li>Plans, demonstrations and results are labelled as different things.</li>
            <li>Every publication states its limitations.</li>
            <li>Vulnerabilities are reported privately before they are discussed.</li>
          </ul>
          <h2 id="claims">What is not claimed here</h2>
          <p>
            This page lists interests and practice, not credentials. It states no
            certifications, employers, academic publications or vulnerability identifiers.
            Material marked as demonstration content is illustrative. See the{" "}
            <AppLink href="/timeline/">timeline</AppLink> for dated, factual entries.
          </p>
        </div>
      </div>
    </>
  );
}
