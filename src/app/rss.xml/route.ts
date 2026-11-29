import { site } from "@/config/site";
import { allDocuments } from "@/lib/content";
import { buildRss } from "@/lib/metadata/rss";

export const dynamic = "force-static";

export function GET() {
  const xml = buildRss({
    title: site.name,
    description: site.description,
    siteUrl: site.url,
    items: allDocuments(),
  });
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
