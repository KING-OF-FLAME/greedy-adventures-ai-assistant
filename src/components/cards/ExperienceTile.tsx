"use client";

import Image from "next/image";
import type { ChatTools } from "@/lib/tools";
import { Flag } from "@/components/site/Flag";

type Item = ChatTools["listPackages"]["output"]["experiences"][number];

export function ExperienceTile({ item, onOpen }: { item: Item; onOpen: () => void }) {
  return (
    <li className="w-[220px] shrink-0 snap-start">
      <button
        type="button"
        onClick={onOpen}
        className="flex h-full w-full flex-col overflow-hidden rounded-card border border-line bg-white text-left transition hover:border-ink-2"
      >
        <span className="relative block aspect-[4/3] w-full bg-mist">
          <Image src={item.photo.url} alt={item.photo.alt} fill sizes="220px" className="object-cover" />
          <span className="absolute top-2.5 left-2.5 rounded-tag bg-white px-2 py-1 text-[12px] leading-none font-semibold text-ink shadow-tag">
            {item.kind === "course" ? "Course" : "Tandem"}
          </span>
        </span>
        <span className="flex flex-1 flex-col px-3.5 pt-3 pb-3.5">
          <span className="line-clamp-2 text-[14.5px] leading-[1.3] font-semibold">{item.name}</span>
          <span className="mt-1 mb-3 flex min-w-0 items-center gap-1.5 text-[12.5px] text-muted">
            {item.flag && <Flag code={item.flag} size={16} />}
            <span className="truncate">
              {item.destination} · {item.duration}
            </span>
          </span>
          <span className="mt-auto flex items-end justify-between border-t border-line pt-2.5 text-[12px] text-muted">
            <span>
              From
              <strong className="block text-[16px] font-semibold text-ink tabular-nums">{item.from.display}</strong>
            </span>
            <span className="text-[12.5px] font-medium text-ink underline underline-offset-4">
              {item.packageCount > 1 ? `${item.packageCount} packages` : "Details"}
            </span>
          </span>
        </span>
      </button>
    </li>
  );
}
