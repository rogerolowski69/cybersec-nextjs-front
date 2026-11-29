type FeedItem = {
  title: string;
  description: string;
  href: string;
  publishedAt: string;
  tags: string[];
};

export type Feed = {
  title: string;
  description: string;
  siteUrl: string;
  items: FeedItem[];
};

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

const escapeXml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => ENTITIES[char] ?? char);

const rfc822 = (date: string): string => new Date(`${date}T00:00:00Z`).toUTCString();

export function buildRss({ title, description, siteUrl, items }: Feed): string {
  const url = (path: string) => escapeXml(`${siteUrl.replace(/\/$/, "")}${path}`);
  const entries = items.map((item) =>
    [
      "<item>",
      `<title>${escapeXml(item.title)}</title>`,
      `<link>${url(item.href)}</link>`,
      `<guid isPermaLink="true">${url(item.href)}</guid>`,
      `<description>${escapeXml(item.description)}</description>`,
      `<pubDate>${rfc822(item.publishedAt)}</pubDate>`,
      ...item.tags.map((tag) => `<category>${escapeXml(tag)}</category>`),
      "</item>",
    ].join(""),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    `<title>${escapeXml(title)}</title>`,
    `<link>${url("/")}</link>`,
    `<description>${escapeXml(description)}</description>`,
    "<language>en</language>",
    `<atom:link href="${url("/rss.xml")}" rel="self" type="application/rss+xml"/>`,
    ...entries,
    "</channel>",
    "</rss>",
  ].join("\n");
}
