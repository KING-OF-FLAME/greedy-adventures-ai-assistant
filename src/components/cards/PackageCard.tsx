"use client";

import Image from "next/image";
import type { Package } from "@/lib/data";
import type { Media } from "@/lib/data";

type Props = {
  experienceName: string;
  pkg: Package & { photo: Media };
  onBook: () => void;
};

// Matches the site's package card: photo, badge, name, what's included,
// divider, price per person, then the action.
export function PackageCard({ experienceName, pkg, onBook }: Props) {
  return (
    <li className="flex w-[260px] shrink-0 snap-start flex-col overflow-hidden rounded-card border border-line bg-white">
      <span className="relative block aspect-[16/10] w-full bg-mist">
        <Image src={pkg.photo.url} alt={pkg.photo.alt} fill sizes="260px" className="object-cover" />
        {pkg.tag && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-white px-2.5 py-1 text-[12px] leading-none font-semibold text-ink shadow-tag">
            {pkg.tag}
          </span>
        )}
      </span>
      <div className="flex flex-1 flex-col px-4 pt-3.5 pb-4">
        <p className="text-[12px] text-muted">{experienceName}</p>
        <h3 className="mt-0.5 text-[16px] leading-tight font-semibold">{pkg.name}</h3>
        <ul className="mt-2.5 mb-3.5 space-y-1.5 text-[13px] leading-snug text-ink-2">
          {pkg.included.map((item) => (
            <li key={item} className="flex gap-2">
              <svg viewBox="0 0 16 16" className="mt-[3px] size-3.5 shrink-0 text-muted" aria-hidden="true">
                <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-3">
          <p className="text-[12px] text-muted tabular-nums">
            <strong className="block text-[19px] font-semibold tracking-[-0.01em] text-ink">{pkg.price.display}</strong>
            per person
          </p>
          <button
            type="button"
            onClick={onBook}
            className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-[13.5px] font-medium text-white transition hover:bg-black"
          >
            Book this
          </button>
        </div>
      </div>
    </li>
  );
}
