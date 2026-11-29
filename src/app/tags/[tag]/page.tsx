import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layouts/page-header";
import { DocumentGrid } from "@/components/sections/document-card";
import { allTags, documentsTagged } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata/page";

type Props = { params: Promise<{ tag: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => allTags().map(([tag]) => ({ tag }));

const summarise = (tag: string) => `Publications tagged “${tag}” across the laboratory.`;

export async function generateMetadata({ params }: Props) {
  const { tag } = await params;
  return pageMetadata({
    title: `Tag: ${tag}`,
    description: summarise(tag),
    path: `/tags/${tag}/`,
  });
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  const documents = documentsTagged(tag);
  if (documents.length === 0) notFound();
  return (
    <>
      <PageHeader
        eyebrow="Tag"
        title={`#${tag}`}
        lead={summarise(tag)}
        trail={[
          { href: "/tags/", label: "Tags" },
          { href: `/tags/${tag}/`, label: tag },
        ]}
      />
      <div className="shell pt-10">
        <DocumentGrid documents={documents} headingLevel="h2" />
      </div>
    </>
  );
}
