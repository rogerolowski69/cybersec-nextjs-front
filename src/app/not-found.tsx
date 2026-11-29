import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="shell flex flex-col items-start gap-4 pt-20">
      <p className="eyebrow">404</p>
      <h1 className="text-4xl font-extrabold">Page not found</h1>
      <p className="max-w-xl text-muted-foreground">
        The address may be wrong, or the document may have moved or still be a draft.
      </p>
      <Button asChild>
        <AppLink href="/knowledge/">Search the knowledge base</AppLink>
      </Button>
    </div>
  );
}
