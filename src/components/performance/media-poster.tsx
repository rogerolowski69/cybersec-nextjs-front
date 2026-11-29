"use client";

import { Pause, Play } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ReducedMotion } from "./reduced-motion";

type Props = {
  /** The still image. Server-rendered and always present. */
  children: ReactNode;
  sources: { src: string; type: string }[];
  label: string;
};

/** A poster that offers an optional video. Nothing downloads until requested. */
export function MediaPoster({ children, sources, label }: Props) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative">
      {children}
      <ReducedMotion>
        {playing && (
          <video
            className="absolute inset-0 size-full rounded-lg object-cover"
            autoPlay
            muted
            loop
            playsInline
            aria-label={label}
          >
            {sources.map((source) => (
              <source key={source.src} {...source} />
            ))}
          </video>
        )}
        <button
          type="button"
          onClick={() => setPlaying((value) => !value)}
          className="absolute right-3 bottom-3 inline-flex min-h-11 items-center gap-2 rounded-md border border-border-strong bg-background/85 px-3 text-sm font-bold hover:border-accent"
        >
          {playing ? (
            <Pause aria-hidden className="size-4" />
          ) : (
            <Play aria-hidden className="size-4" />
          )}
          {playing ? "Stop animation" : "Play animation"}
        </button>
      </ReducedMotion>
    </div>
  );
}
