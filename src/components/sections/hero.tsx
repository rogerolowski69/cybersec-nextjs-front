import { ArrowRight } from "lucide-react";
import { MediaPoster } from "@/components/performance/media-poster";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import type { DocumentMeta } from "@/lib/content/types";
import { asset } from "@/lib/paths";

const WIDTHS = [640, 720, 960, 1440, 1920];

const sources = (extension: string) =>
  WIDTHS.map((width) => `${asset(`/images/hero-${width}.${extension}`)} ${width}w`).join(
    ", ",
  );

const SIZES = "(min-width: 76rem) 40rem, (min-width: 64rem) 52vw, calc(100vw - 2rem)";

const CAPABILITIES = [
  "Python, Rust and TypeScript",
  "Adversarial machine learning",
  "Cryptography and privacy",
  "Containers and infrastructure",
];

export function Hero({ ongoing }: { ongoing: DocumentMeta[] }) {
  return (
    <div className="border-b border-border">
      <div className="shell grid items-center gap-8 py-8 lg:grid-cols-[1fr_1.15fr] lg:py-16">
        <div className="flex flex-col gap-5">
          <p className="eyebrow">{site.tagline}</p>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl xl:text-6xl">
            Security research, forged and <span className="text-accent">tested</span>.
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">{site.description}</p>
          <ul
            aria-label="Engineering capabilities"
            className="grid gap-x-6 gap-y-1 font-mono text-sm sm:grid-cols-2"
          >
            {CAPABILITIES.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span aria-hidden className="size-1.5 rotate-45 bg-accent" />
                {item}
              </li>
            ))}
          </ul>
          {/* Stacked on phones: a row there rewraps when the web font arrives. */}
          <div className="grid gap-3 sm:flex sm:flex-wrap">
            <Button asChild>
              <AppLink href="/research/">
                Read the research
                <ArrowRight aria-hidden />
              </AppLink>
            </Button>
            <Button asChild variant="outline">
              <AppLink href="/projects/">Engineering projects</AppLink>
            </Button>
          </div>
          {ongoing.length > 0 && (
            <div className="border-t border-border pt-3 text-sm">
              <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Ongoing work
              </p>
              <ul>
                {ongoing.map((document) => (
                  <li key={document.id}>
                    <AppLink
                      href={document.href}
                      className="inline-block py-1 underline decoration-border-strong underline-offset-4 hover:decoration-accent"
                    >
                      {document.title}
                    </AppLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <figure>
          <MediaPoster
            label="Slow movement across the forge artwork"
            sources={[
              { src: asset("/videos/forge.webm"), type: "video/webm" },
              { src: asset("/videos/forge.mp4"), type: "video/mp4" },
            ]}
          >
            <picture>
              <source type="image/avif" srcSet={sources("avif")} sizes={SIZES} />
              <img
                src={asset("/images/hero-960.webp")}
                srcSet={sources("webp")}
                sizes={SIZES}
                width={1920}
                height={1200}
                fetchPriority="high"
                alt="An iron anvil holds an unfinished patterned steel blade etched with circuit traces. Sparks rise from it and turn into equations, code and a neural network."
                className="aspect-[16/10] h-auto w-full rounded-lg border border-border"
              />
            </picture>
          </MediaPoster>
          <figcaption className="mt-2 font-mono text-xs text-muted-foreground">
            Original procedural render. Source: scripts/hero/render.py
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
