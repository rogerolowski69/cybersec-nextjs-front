import {
  DocumentPage,
  type DocumentProps,
  documentMetadata,
  documentParams,
} from "@/features/documents/route";

export const dynamicParams = false;
export const generateStaticParams = () => documentParams("writeups");
export const generateMetadata = (props: DocumentProps) =>
  documentMetadata("writeups", props);

export default function Page(props: DocumentProps) {
  return <DocumentPage collection="writeups" {...props} />;
}
