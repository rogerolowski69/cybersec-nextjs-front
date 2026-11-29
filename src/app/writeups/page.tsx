import { CollectionPage, collectionMetadata } from "@/features/documents/collection-page";

export const metadata = collectionMetadata("writeups");

export default function Page() {
  return <CollectionPage collection="writeups" />;
}
