import { CollectionPage, collectionMetadata } from "@/features/documents/collection-page";

export const metadata = collectionMetadata("projects");

export default function Page() {
  return <CollectionPage collection="projects" />;
}
