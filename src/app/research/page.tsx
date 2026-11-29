import { CollectionPage, collectionMetadata } from "@/features/documents/collection-page";

export const metadata = collectionMetadata("research");

export default function Page() {
  return <CollectionPage collection="research" />;
}
