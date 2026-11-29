import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layouts/page-header";
import { DocumentGrid } from "@/components/sections/document-card";
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@/config/taxonomy";
import { documentsInCategory } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata/page";

type Props = { params: Promise<{ category: string }> };

export const dynamicParams = false;

export const generateStaticParams = () =>
  CATEGORIES.filter((c) => documentsInCategory(c).length > 0).map((category) => ({
    category,
  }));

const resolve = async ({ params }: Props): Promise<Category> => {
  const { category } = await params;
  return CATEGORIES.find((known) => known === category) ?? notFound();
};

const summarise = (category: Category) =>
  `Research, labs, writeups and reference articles on ${CATEGORY_LABELS[category].toLowerCase()}.`;

export async function generateMetadata(props: Props) {
  const category = await resolve(props);
  return pageMetadata({
    title: CATEGORY_LABELS[category],
    description: summarise(category),
    path: `/categories/${category}/`,
  });
}

export default async function CategoryPage(props: Props) {
  const category = await resolve(props);
  return (
    <>
      <PageHeader
        eyebrow="Category"
        title={CATEGORY_LABELS[category]}
        lead={summarise(category)}
        trail={[
          { href: "/knowledge/", label: "Knowledge" },
          { href: `/categories/${category}/`, label: CATEGORY_LABELS[category] },
        ]}
      />
      <div className="shell pt-10">
        <DocumentGrid documents={documentsInCategory(category)} headingLevel="h2" />
      </div>
    </>
  );
}
