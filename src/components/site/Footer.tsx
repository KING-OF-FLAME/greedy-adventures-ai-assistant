import Image from "next/image";
import { data } from "@/lib/data";

const SITE = "https://greedyadventures.com";

const COLUMNS = [
  {
    title: "Destinations",
    links: data.destinations.map((d) => ({ label: d.name, href: d.url ?? `${SITE}/destinations` })),
  },
  {
    title: "Company",
    links: [
      { label: "Memories", href: SITE },
      { label: "Contact us", href: SITE },
      { label: "How the assistant works", href: "/trust" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Cancellations", href: data.cancellation_policy.url },
      { label: "My bookings", href: SITE },
      { label: "My account", href: SITE },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-8 bg-night pt-16 pb-24 text-white">
      <div className="mx-auto grid w-full max-w-[1248px] gap-10 px-6 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <Image
          src={data.company.logo}
          alt="Greedy Adventures"
          width={82}
          height={38}
          className="h-[38px] w-auto brightness-0 invert"
        />
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h3 className="mb-3.5 text-[15px] font-medium">{c.title}</h3>
            <ul className="space-y-2.5 text-[14px] text-white/60">
              {c.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="transition hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto mt-14 flex w-full max-w-[1248px] flex-col gap-3 border-t border-white/10 px-6 pt-6 text-[13px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Greedy Adventures</p>
        <p>A working copy of the greedyadventures.com homepage with a booking assistant.</p>
      </div>
    </footer>
  );
}
