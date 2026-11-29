import { PageHeader } from "@/components/layouts/page-header";
import { AppLink } from "@/components/ui/app-link";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/metadata/page";

const description =
  "How to get in touch about research, collaboration or a security report.";

export const metadata = pageMetadata({
  title: "Contact",
  description,
  path: "/contact/",
});

export default function ContactPage() {
  const { email, github, pgpUrl, securityEmail, securityReportUrl } = site.contact;
  const channels = [
    email && { label: "Email", href: `mailto:${email}`, text: email },
    securityEmail && {
      label: "Security reports",
      href: `mailto:${securityEmail}`,
      text: securityEmail,
    },
    securityReportUrl && {
      label: "Private vulnerability reports",
      href: securityReportUrl,
      text: securityReportUrl,
    },
    github && { label: "GitHub", href: github, text: github },
    pgpUrl && { label: "PGP key", href: pgpUrl, text: pgpUrl },
  ].filter((channel) => channel !== "");

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Contact information"
        lead={description}
        trail={[{ href: "/contact/", label: "Contact" }]}
      />
      <div className="shell pt-10">
        <div className="prose-forge">
          <h2 id="channels">Channels</h2>
          {channels.length > 0 ? (
            <dl>
              {channels.map((channel) => (
                <div key={channel.label} className="mb-4">
                  <dt className="eyebrow">{channel.label}</dt>
                  <dd>
                    <a
                      href={channel.href}
                      rel="noopener noreferrer"
                      className="break-all"
                    >
                      {channel.text}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p>
              No public contact channel is configured for this deployment. The site owner
              sets one at build time with the <code>SITE_CONTACT_EMAIL</code>,{" "}
              <code>SITE_SECURITY_EMAIL</code> or <code>SITE_GITHUB_URL</code> variables.
            </p>
          )}
          <h2 id="reports">Security reports</h2>
          <p>
            Read the <AppLink href="/security/">responsible disclosure policy</AppLink>{" "}
            before sending details of a vulnerability.
          </p>
        </div>
      </div>
    </>
  );
}
