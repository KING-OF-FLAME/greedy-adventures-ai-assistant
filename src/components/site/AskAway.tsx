"use client";

import Image from "next/image";
import { getExperience } from "@/lib/data";
import { ChatIcon } from "@/components/icons";
import { useChatWidget } from "@/components/chat/ChatProvider";

export function AskAway() {
  const { open } = useChatWidget();
  const photo = getExperience("pokhara-tandem")?.media.photos[4];

  return (
    <section className="mx-auto mt-20 grid w-full max-w-[1248px] items-center gap-10 px-6 py-16 sm:mt-28 md:grid-cols-2">
      <div>
        <h2 className="display text-[56px] leading-[0.95] sm:text-[72px]">
          Nervous?
          <br />
          Good.
          <br />
          Ask away.
        </h2>
        <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink-2">
          The questions first-timers ask most. Anything else, leave your number and a real person calls you back.
        </p>
        <button
          type="button"
          onClick={open}
          className="mt-7 inline-flex h-[46px] items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-white transition hover:-translate-y-px hover:bg-black"
        >
          Ask us anything
          <ChatIcon size={16} />
        </button>
      </div>
      {photo && (
        <div className="relative aspect-[4/3] overflow-hidden rounded-place bg-mist">
          <Image src={photo.url} alt={photo.alt} fill sizes="(min-width: 768px) 600px, 100vw" className="object-cover" />
        </div>
      )}
    </section>
  );
}
