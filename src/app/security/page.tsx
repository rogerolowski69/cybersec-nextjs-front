import { PageHeader } from "@/components/layouts/page-header";
import { AppLink } from "@/components/ui/app-link";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/metadata/page";

const description =
  "How to report a vulnerability in this site, and what good-faith researchers can expect.";

export const metadata = pageMetadata({
  title: "Responsible disclosure",
  description,
  path: "/security/",
});

export default function SecurityPage() {
  const { securityEmail, securityReportUrl } = site.contact;
  return (
    <>
      <PageHeader
        eyebrow="Security"
        title="Responsible disclosure policy"
        lead={description}
        trail={[{ href: "/security/", label: "Security policy" }]}
      />
      <div className="shell pt-10">
        <div className="prose-forge">
          <h2 id="report">How to report</h2>
          {securityReportUrl && (
            <p>
              Open a{" "}
              <a href={securityReportUrl} rel="noopener noreferrer">
                private vulnerability report
              </a>
              : choose <strong>Report a vulnerability</strong> on that page.
            </p>
          )}
          {securityEmail && (
            <p>
              Email <a href={`mailto:${securityEmail}`}>{securityEmail}</a>.
            </p>
          )}
          {securityReportUrl || securityEmail ? (
            <p>
              Include the affected URL, the steps to reproduce and the impact you
              observed.
            </p>
          ) : (
            <p>
              A private reporting channel is not configured for this deployment. Use the
              channels on the <AppLink href="/contact/">contact page</AppLink> to ask for
              one, without including vulnerability details.
            </p>
          )}
          <h2 id="scope">Scope</h2>
          <p>
            This website and its published source code. Hosting providers, third-party
            services and any system that this site merely links to are out of scope.
          </p>
          <h2 id="rules">Rules for testing</h2>
          <ul>
            <li>Do not run denial-of-service, spam or social engineering tests.</li>
            <li>Do not access, change or keep data that is not yours.</li>
            <li>Stop at the minimum proof needed to show the problem.</li>
            <li>Allow a reasonable time for a fix before publishing details.</li>
          </ul>
          <h2 id="expect">What to expect</h2>
          <p>
            Reports are read and answered on a best-effort basis. Research that follows
            this policy is considered authorised for this site, and no legal action will
            be started over it by the site owner. This cannot authorise testing of systems
            owned by anyone else. There is no paid bounty.
          </p>
        </div>
      </div>
    </>
  );
}
