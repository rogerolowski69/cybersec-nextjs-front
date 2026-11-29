import {
  DocumentPage,
  type DocumentProps,
  documentMetadata,
  documentParams,
} from "@/features/documents/route";

export const dynamicParams = false;
export const generateStaticParams = () => documentParams("knowledge");
export const generateMetadata = (props: DocumentProps) =>
  documentMetadata("knowledge", props);

export default function Page(props: DocumentProps) {
  return <DocumentPage collection="knowledge" {...props} />;
}
