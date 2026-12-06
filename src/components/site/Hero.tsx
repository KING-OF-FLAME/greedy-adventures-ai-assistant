"use client";

import Image from "next/image";
import { data } from "@/lib/data";
import { ChatIcon, ChevronDownIcon } from "@/components/icons";
import { useChatWidget } from "@/components/chat/ChatProvider";

const NAV = [
  { href: "#destinations", label: "Destinations" },
  { href: "#learn", label: "Learn" },
  { href: "#jumps", label: "First jumps" },
];

export function Hero() {
  const { open } = useChatWidget();
  const { company } = data;

  return (
    <section className="relative flex h-svh min-h-[540px] flex-col overflow-hidden bg-sky text-white sm:min-h-[620px]">
      <Image
        src={company.hero_image.url}
        alt={company.hero_image.alt}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-black/15" aria-hidden="true" />

      <nav className="relative z-10 flex h-20 flex-none items-center px-6 lg:px-16" aria-label="Main">
        <a href="#top" className="inline-flex items-center" aria-label="Greedy Adventures home">
          <Image
            src={company.logo}
            alt="Greedy Adventures"
            width={82}
            height={38}
            className="h-[30px] w-auto brightness-0 invert lg:h-[38px]"
          />
        </a>
        <ul className="absolute left-1/2 hidden -translate-x-1/2 gap-[34px] text-sm tracking-[0.01em] md:flex">
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href} className="opacity-95 underline-offset-[5px] hover:underline hover:opacity-100">
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={open}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13.5px] font-medium text-ink transition hover:-translate-y-px"
        >
          <ChatIcon size={15} />
          Ask us
        </button>
      </nav>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-[42vh] text-center sm:px-16 sm:pb-20">
        <h1 className="display text-[42px] tracking-[0.03em] text-balance [text-shadow:0_2px_24px_rgb(6_24_60/0.35)] sm:text-[clamp(44px,5.2vw,76px)]">
          {company.tagline}
        </h1>
        <p className="mt-3 text-[15px] font-medium text-white/90 [text-shadow:0_1px_16px_rgb(6_24_60/0.45)] sm:mt-4 sm:text-[19px]">
          {company.subtitle}
        </p>
        <div className="mt-6 flex gap-2.5 sm:mt-7">
          <a href="#destinations" className="inline-flex h-[46px] items-center rounded-full bg-white px-6 text-[15px] font-medium text-ink transition hover:-translate-y-px">
            Destinations
          </a>
          <a href="#learn" className="inline-flex h-[46px] items-center rounded-full bg-ink px-6 text-[15px] font-medium text-white transition hover:-translate-y-px hover:bg-black">
            Learn
          </a>
        </div>
      </div>

      <a
        href="#destinations"
        aria-label="Scroll to destinations"
        className="absolute bottom-6 left-1/2 z-10 grid size-10 -translate-x-1/2 place-items-center rounded-full bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/50"
      >
        <ChevronDownIcon size={18} />
      </a>
    </section>
  );
}
