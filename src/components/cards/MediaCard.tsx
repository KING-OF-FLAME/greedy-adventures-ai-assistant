"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Media, Video } from "@/lib/data";
import { ArrowRightIcon } from "@/components/icons";

type Props = { name: string; photos: Media[]; videos: Video[] };

export function MediaCard({ name, photos, videos }: Props) {
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLUListElement>(null);

  function go(to: number) {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(photos.length - 1, to));
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  }

  return (
    <div className="space-y-3">
      {photos.length > 0 && (
        <figure className="overflow-hidden rounded-card border border-line bg-white">
          <div className="relative">
            <ul
              ref={track}
              aria-label={`Photos of ${name}`}
              onScroll={(e) => {
                const el = e.currentTarget;
                setIndex(Math.round(el.scrollLeft / el.clientWidth));
              }}
              className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
            >
              {photos.map((p, i) => (
                <li key={p.url} className="relative aspect-[4/3] w-full shrink-0 snap-center bg-mist">
                  <Image src={p.url} alt={p.alt} fill sizes="360px" className="object-cover" priority={i === 0} />
                </li>
              ))}
            </ul>
            {photos.length > 1 && (
              <div className="absolute inset-x-2 top-1/2 flex -translate-y-1/2 justify-between">
                <button
                  type="button"
                  onClick={() => go(index - 1)}
                  disabled={index === 0}
                  aria-label="Previous photo"
                  className="grid size-8 place-items-center rounded-full bg-white text-ink shadow-tag transition disabled:opacity-0"
                >
                  <ArrowRightIcon size={15} className="rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  disabled={index === photos.length - 1}
                  aria-label="Next photo"
                  className="grid size-8 place-items-center rounded-full bg-white text-ink shadow-tag transition disabled:opacity-0"
                >
                  <ArrowRightIcon size={15} />
                </button>
              </div>
            )}
          </div>
          <figcaption className="flex items-start justify-between gap-3 px-3.5 py-2.5 text-[12.5px] text-muted">
            <span className="line-clamp-2">{photos[index]?.alt || name}</span>
            <span className="shrink-0 tabular-nums">
              {index + 1} / {photos.length}
            </span>
          </figcaption>
        </figure>
      )}

      {videos.length > 0 && (
        <ul aria-label={`Videos of ${name}`} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5">
          {videos.map((v) => (
            <li key={v.url} className="w-[180px] shrink-0 snap-start">
              <video
                controls
                playsInline
                preload="metadata"
                poster={v.poster}
                className="aspect-[9/16] w-full rounded-card bg-night object-cover"
                aria-label={v.caption}
              >
                <source src={v.url} type="video/mp4" />
              </video>
              <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-ink-2">{v.caption}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
