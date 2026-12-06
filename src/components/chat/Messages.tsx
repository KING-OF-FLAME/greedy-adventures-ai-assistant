"use client";

import type { ChatMessage } from "@/lib/tools";
import { BookingCard } from "@/components/cards/BookingCard";
import { Carousel } from "@/components/cards/Carousel";
import { ExperienceTile } from "@/components/cards/ExperienceTile";
import { MediaCard } from "@/components/cards/MediaCard";
import { PackageCard } from "@/components/cards/PackageCard";

type Props = { messages: ChatMessage[]; onAsk: (text: string) => void };

export function Messages({ messages, onAsk }: Props) {
  return (
    <>
      {messages.map((m) =>
        m.role === "user" ? (
          <div key={m.id} className="flex justify-end">
            <p className="max-w-[85%] rounded-[18px] rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-snug whitespace-pre-wrap text-white">
              {m.parts.map((p) => (p.type === "text" ? p.text : "")).join("")}
            </p>
          </div>
        ) : (
          <div key={m.id} className="space-y-3 text-[15px] leading-relaxed text-ink">
            {m.parts.map((part, i) => (
              <Part key={i} part={part} onAsk={onAsk} />
            ))}
          </div>
        ),
      )}
    </>
  );
}

function Part({ part, onAsk }: { part: ChatMessage["parts"][number]; onAsk: (text: string) => void }) {
  switch (part.type) {
    case "text":
      return part.text ? <p className="max-w-[92%] whitespace-pre-wrap">{part.text}</p> : null;

    case "tool-listPackages": {
      if (part.state === "output-error") return <ToolError />;
      if (part.state !== "output-available") return <Loading text="Looking up experiences" />;
      const { experiences } = part.output;
      if (experiences.length === 0) return null;
      return (
        <Carousel label="Experiences">
          {experiences.map((x) => (
            <ExperienceTile key={x.id} item={x} onOpen={() => onAsk(`Show me the packages for the ${x.name}.`)} />
          ))}
        </Carousel>
      );
    }

    case "tool-getExperience": {
      if (part.state === "output-error") return <ToolError />;
      if (part.state !== "output-available") return <Loading text="Getting the packages" />;
      const out = part.output;
      if (!out.found) return null;
      return (
        <Carousel label={`Packages for ${out.name}`}>
          {out.packages.map((p) => (
            <PackageCard
              key={p.id}
              experienceName={out.name}
              pkg={p}
              onBook={() => onAsk(`I'd like to book the ${p.name} package of the ${out.name}.`)}
            />
          ))}
        </Carousel>
      );
    }

    case "tool-showMedia": {
      if (part.state === "output-error") return <ToolError />;
      if (part.state !== "output-available") return <Loading text="Finding photos and videos" />;
      const out = part.output;
      if (!out.found) return null;
      return <MediaCard name={out.name} photos={out.photos} videos={out.videos} />;
    }

    case "tool-proposeBooking": {
      if (part.state === "output-error") return <ToolError />;
      if (part.state !== "output-available") return <Loading text="Preparing the booking card" />;
      return part.output.shown ? <BookingCard proposal={part.output} /> : null;
    }

    default:
      return null;
  }
}

function Loading({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-2 text-[13px] text-muted" role="status">
      <span className="size-1.5 animate-dot rounded-full bg-muted" />
      {text}
    </p>
  );
}

function ToolError() {
  return <p className="text-[13px] text-muted">That didn&apos;t load. Ask again and I&apos;ll retry.</p>;
}

export function Typing() {
  return (
    <div className="flex items-center gap-1 py-2" role="status" aria-label="Writing a reply">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 animate-dot rounded-full bg-muted"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}
