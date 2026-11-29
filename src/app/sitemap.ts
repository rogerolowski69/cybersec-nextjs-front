import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { allDocuments } from "@/lib/content";
import { sitemapRoutes } from "@/lib/content/routes";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const documents = allDocuments();
  const updated = new Map(documents.map((d) => [d.href, d.updatedAt]));
  return sitemapRoutes(documents).map((path) => {
    const lastModified = updated.get(path);
    return { url: absoluteUrl(path), ...(lastModified && { lastModified }) };
  });
}
