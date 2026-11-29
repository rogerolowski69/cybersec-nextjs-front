import {
  DocumentPage,
  type DocumentProps,
  documentMetadata,
  documentParams,
} from "@/features/documents/route";

export const dynamicParams = false;
export const generateStaticParams = () => documentParams("labs");
export const generateMetadata = (props: DocumentProps) => documentMetadata("labs", props);

export default function Page(props: DocumentProps) {
  return <DocumentPage collection="labs" {...props} />;
}
