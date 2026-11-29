type Input = {
  email: string;
  reportUrl: string;
  siteUrl: string;
  now: Date;
};

/** RFC 9116 text, or null when there is no contact to publish. */
export function securityTxt({ email, reportUrl, siteUrl, now }: Input): string | null {
  if (reportUrl && !reportUrl.startsWith("https://")) {
    throw new Error("the security report URL must use https");
  }
  const contacts = [email && `mailto:${email}`, reportUrl].filter(Boolean);
  if (contacts.length === 0) return null;
  // Expires is required, so the site must be rebuilt at least this often.
  const expires = new Date(now.getTime() + 180 * 86_400_000).toISOString();
  return [
    ...contacts.map((contact) => `Contact: ${contact}`),
    `Expires: ${expires}`,
    "Preferred-Languages: en",
    `Canonical: ${siteUrl}/.well-known/security.txt`,
    `Policy: ${siteUrl}/security/`,
    "",
  ].join("\n");
}
