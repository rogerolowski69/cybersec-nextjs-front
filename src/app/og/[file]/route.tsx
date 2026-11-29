import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { CATEGORY_LABELS, COLLECTION_LABELS } from "@/config/taxonomy";
import { allDocuments } from "@/lib/content";

export const dynamic = "force-static";
export const dynamicParams = false;

const cards = () => [
  { file: "site.png", label: site.tagline, title: site.name },
  ...allDocuments().map((d) => ({
    file: `${d.collection}-${d.slug}.png`,
    label: `${COLLECTION_LABELS[d.collection]} · ${CATEGORY_LABELS[d.category]}`,
    title: d.title,
  })),
];

export const generateStaticParams = () => cards().map(({ file }) => ({ file }));

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const card = cards().find((candidate) => candidate.file === file);
  if (!card) return new Response("Not found", { status: 404 });
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 80,
        background: "#0a0c0f",
        color: "#e7e9ee",
        borderBottom: "16px solid #ee8a43",
      }}
    >
      <div style={{ display: "flex", fontSize: 28, color: "#ee8a43" }}>{card.label}</div>
      <div style={{ display: "flex", fontSize: 68, lineHeight: 1.15 }}>{card.title}</div>
      <div style={{ display: "flex", fontSize: 32, color: "#a5aebc" }}>{site.name}</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
