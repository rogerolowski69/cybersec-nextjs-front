import { CollectionPage, collectionMetadata } from "@/features/documents/collection-page";

export const metadata = collectionMetadata("labs");

export default function Page() {
  return <CollectionPage collection="labs" />;
}
