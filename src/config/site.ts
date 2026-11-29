/**
 * Branding and identity. Every value can be overridden at build time, so the
 * site can be renamed without editing components. Read on the server only.
 */
const env = (name: string, fallback = ""): string =>
  process.env[name]?.trim() || fallback;

/** The owner's public profile and repository; override for another deployment. */
const profile = "https://github.com/rogerolowski69";
const repository = `${profile}/cybersec-nextjs-front`;

const siteUrl = env("SITE_URL", "http://localhost:3000").replace(/\/$/, "");

export const site = {
  name: env("SITE_NAME", "Algorithm Forge"),
  tagline: env("SITE_TAGLINE", "Cybersecurity research and engineering laboratory"),
  description: env(
    "SITE_DESCRIPTION",
    "Research notes, laboratory designs and engineering case studies on security, machine learning, privacy and resilient infrastructure.",
  ),
  author: env("SITE_AUTHOR", "rogerolowski69"),
  /** Public origin including any base path, without a trailing slash. */
  url: siteUrl,
  basePath: env("BASE_PATH"),
  contact: {
    email: env("SITE_CONTACT_EMAIL"),
    securityEmail: env("SITE_SECURITY_EMAIL"),
    github: env("SITE_GITHUB_URL", profile),
    securityReportUrl: env(
      "SITE_SECURITY_REPORT_URL",
      `${repository}/security/advisories`,
    ),
    pgpUrl: env("SITE_PGP_URL"),
  },
} as const;

export const absoluteUrl = (path: string): string => `${site.url}${path}`;
