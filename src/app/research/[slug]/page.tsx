import {
  DocumentPage,
  type DocumentProps,
  documentMetadata,
  documentParams,
} from "@/features/documents/route";

export const dynamicParams = false;
export const generateStaticParams = () => documentParams("research");
export const generateMetadata = (props: DocumentProps) =>
  documentMetadata("research", props);

export default function Page(props: DocumentProps) {
  return <DocumentPage collection="research" {...props} />;
}
