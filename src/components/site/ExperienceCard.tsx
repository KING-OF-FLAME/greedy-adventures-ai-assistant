"use client";

import Image from "next/image";
import { fromPrice, getDestination, type Experience } from "@/lib/data";
import { cardIcons } from "@/components/icons";
import { useChatWidget } from "@/components/chat/ChatProvider";
import { Flag } from "./Flag";

export function ExperienceCard({ experience: e }: { experience: Experience }) {
  const { ask } = useChatWidget();
  const dest = getDestination(e.destination_id);
  const price = fromPrice(e);

  return (
    <button
      type="button"
      onClick={() => ask(`Tell me about the ${e.name}.`)}
      className="group flex h-full w-full snap-start flex-col overflow-hidden rounded-card border border-line bg-white text-left transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-lift"
    >
      <span className="relative block aspect-[4/5] w-full overflow-hidden bg-mist">
        <Image
          src={e.media.hero.url}
          alt={e.media.hero.alt}
          fill
          sizes="(min-width: 1024px) 230px, (min-width: 640px) 30vw, 60vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-tag bg-white px-2.5 py-1.5 text-[12.5px] leading-none font-semibold text-ink shadow-tag">
          {e.card.tag}
        </span>
      </span>
      <span className="flex flex-1 flex-col px-4 pt-3.5 pb-4">
        <span className="line-clamp-2 min-h-[2.6em] text-[15.5px] leading-[1.3] font-semibold tracking-[-0.01em]">{e.name}</span>
        <span className="mt-1.5 mb-3.5 flex flex-col gap-1 text-[12.5px] leading-[1.35] text-muted">
          {e.card.meta.map((m) => {
            const Icon = cardIcons[m.icon];
            return (
              <span key={m.text} className="flex min-w-0 items-center gap-1.5">
                <Icon size={14} className="shrink-0" />
                <span className="truncate">{m.text}</span>
              </span>
            );
          })}
        </span>
        <span className="mt-auto flex items-end justify-between gap-2.5 border-t border-line pt-3">
          <span className="text-[12.5px] whitespace-nowrap text-muted tabular-nums">
            From
            <strong className="block text-[18px] font-semibold tracking-[-0.01em] text-ink">{price.display}</strong>
          </span>
          {dest && (
            <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-ink-2">
              <Flag code={dest.flag} />
              <span className="truncate">{dest.name}</span>
            </span>
          )}
        </span>
      </span>
    </button>
  );
}
