"use client";

import Image from "next/image";
import { data, destinationSummary } from "@/lib/data";
import { useChatWidget } from "@/components/chat/ChatProvider";
import { Flag } from "./Flag";

export function Destinations() {
  const { ask } = useChatWidget();

  return (
    <section id="destinations" className="mx-auto w-full max-w-[1248px] scroll-mt-6 px-6 pt-16 sm:pt-20">
      <h2 className="display mb-6 text-[40px] sm:text-[46px] lg:text-[54px]">Where to next?</h2>
      <ul className="no-scrollbar grid snap-x snap-mandatory auto-cols-[44%] grid-flow-col gap-3 overflow-x-auto sm:auto-cols-[calc((100%-3*16px)/4)] sm:gap-4 lg:auto-cols-[calc((100%-5*16px)/6)]">
        {data.destinations.map((d) => {
          const card = destinationSummary(d);
          return (
          <li key={d.id} className="snap-start">
            <button
              type="button"
              onClick={() => ask(`What can I do in ${d.name}?`)}
              className="group relative isolate block aspect-[5/8] w-full overflow-hidden rounded-place bg-night text-left text-white"
            >
              <Image
                src={d.image.url}
                alt={d.image.alt}
                fill
                sizes="(min-width: 1024px) 200px, (min-width: 640px) 25vw, 44vw"
                className="-z-20 object-cover transition-transform duration-700 group-hover:scale-105"
              />
              {/* Flat shade so the text stays readable; the brief rules out fades. */}
              <span className="absolute inset-x-0 bottom-0 -z-10 h-[46%] bg-black/55" aria-hidden="true" />
              <span className="absolute inset-x-2.5 bottom-3.5 text-center sm:inset-x-3.5">
                <span className="mx-auto mb-2.5 block w-fit">
                  <Flag code={d.flag} shape="1x1" size={20} />
                </span>
                <span className="block text-[13px] font-semibold tracking-[0.16em] uppercase">{d.name}</span>
                {card && (
                  <span className="mt-3 grid grid-cols-2 border-t border-white/20 pt-2.5">
                    <span className="text-left">
                      <span className="block text-[9px] font-bold tracking-[0.12em] uppercase opacity-60">Altitude</span>
                      <span className="mt-[3px] block text-[11px] font-semibold tabular-nums">{card.altitude}</span>
                    </span>
                    <span className="text-right">
                      <span className="block text-[9px] font-bold tracking-[0.12em] uppercase opacity-60">From</span>
                      <span className="mt-[3px] block text-[11px] font-semibold tabular-nums">{card.from}</span>
                    </span>
                  </span>
                )}
              </span>
            </button>
          </li>
          );
        })}
      </ul>
    </section>
  );
}
