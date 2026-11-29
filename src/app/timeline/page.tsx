import { PageHeader } from "@/components/layouts/page-header";
import { Timeline } from "@/components/mdx/blocks";
import { TIMELINE } from "@/config/timeline";
import { pageMetadata } from "@/lib/metadata/page";

const description =
  "Dated engineering and research milestones, with planned work marked as planned.";

export const metadata = pageMetadata({
  title: "Timeline",
  description,
  path: "/timeline/",
});

export default function TimelinePage() {
  return (
    <>
      <PageHeader
        eyebrow="History"
        title="Engineering and research timeline"
        lead={description}
        trail={[{ href: "/timeline/", label: "Timeline" }]}
      />
      <div className="shell pt-10">
        <div className="prose-forge">
          <h2 className="sr-only">Entries</h2>
          <Timeline entries={TIMELINE} />
        </div>
      </div>
    </>
  );
}
