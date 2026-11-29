import {
  DocumentPage,
  type DocumentProps,
  documentMetadata,
  documentParams,
} from "@/features/documents/route";

export const dynamicParams = false;
export const generateStaticParams = () => documentParams("projects");
export const generateMetadata = (props: DocumentProps) =>
  documentMetadata("projects", props);

export default function Page(props: DocumentProps) {
  return <DocumentPage collection="projects" {...props} />;
}
