"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AppLink } from "@/components/ui/app-link";
import { Input } from "@/components/ui/input";
import { COLLECTION_LABELS } from "@/config/taxonomy";
import { asset } from "@/lib/paths";
import { openSearchIndex, type SearchHit } from "./index";

type Search = (query: string) => SearchHit[];
type State =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; search: Search };

export default function SearchPanel() {
  const id = useId();
  const [state, setState] = useState<State>({ status: "loading" });
  const [query, setQuery] = useState("");
  const field = useRef<HTMLInputElement>(null);

  // The field appears because the reader pressed "Open search".
  useEffect(() => field.current?.focus(), []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(asset("/search-index.json"), { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        setState({ status: "ready", search: openSearchIndex(await response.text()) });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "failed" });
      });
    return () => controller.abort();
  }, []);

  const hits = state.status === "ready" ? state.search(query) : [];
  const message =
    state.status === "loading"
      ? "Loading the search index…"
      : state.status === "failed"
        ? "The search index could not be loaded. Browse the categories below instead."
        : query.trim()
          ? `${hits.length} result${hits.length === 1 ? "" : "s"}`
          : "Type to search every publication.";

  return (
    <search className="flex flex-col gap-3">
      <label htmlFor={id} className="font-bold">
        Search publications
      </label>
      <Input
        id={id}
        type="search"
        autoComplete="off"
        ref={field}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="e.g. rootless containers"
      />
      <p role="status" className="text-sm text-muted-foreground">
        {message}
      </p>
      <ol className="flex flex-col gap-2">
        {hits.slice(0, 12).map((hit) => (
          <li key={hit.id} className="rounded-md border border-border bg-elevated p-3">
            <AppLink href={hit.href} className="font-bold hover:text-accent-strong">
              {hit.title}
            </AppLink>
            <p className="text-sm text-muted-foreground">
              {COLLECTION_LABELS[hit.collection]} · {hit.readingMinutes} min ·{" "}
              {hit.description}
            </p>
          </li>
        ))}
      </ol>
    </search>
  );
}
