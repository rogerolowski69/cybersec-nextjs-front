import type { Metadata } from "next";
import { absoluteUrl, site } from "@/config/site";

type Input = {
  title: string;
  description: string;
  path: string;
  /** File name under /og/ without extension. */
  image?: string;
  article?: { publishedAt: string; updatedAt: string; author: string; tags: string[] };
};

export function pageMetadata(input: Input): Metadata {
  const { title, description, path, image = "site", article } = input;
  const url = absoluteUrl(path);
  const images = [
    { url: absoluteUrl(`/og/${image}.png`), width: 1200, height: 630, alt: title },
  ];
  const shared = { title, description, url, siteName: site.name, images };
  return {
    title,
    description,
    alternates: {
      canonical: url,
      types: { "application/rss+xml": absoluteUrl("/rss.xml") },
    },
    openGraph: article
      ? {
          ...shared,
          type: "article",
          publishedTime: article.publishedAt,
          modifiedTime: article.updatedAt,
          authors: [article.author],
          tags: article.tags,
        }
      : { ...shared, type: "website" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
