import type { Experience } from "@/lib/data";
import { ExperienceCard } from "./ExperienceCard";

type Props = { id: string; label: string; title: string; experiences: Experience[] };

export function ExperienceRow({ id, label, title, experiences }: Props) {
  return (
    <section id={id} className="mx-auto w-full max-w-[1248px] scroll-mt-6 px-6 pt-16 sm:pt-24">
      <p className="text-base text-muted">{label}</p>
      <h2 className="display mt-2.5 mb-6 text-[40px] sm:text-[46px] lg:text-[54px]">{title}</h2>
      <ul className="no-scrollbar grid snap-x snap-mandatory auto-cols-[62%] grid-flow-col gap-3 overflow-x-auto pb-2 sm:auto-cols-[calc((100%-2*16px)/3)] sm:gap-4 lg:auto-cols-[calc((100%-4*16px)/5)]">
        {experiences.map((e) => (
          <li key={e.id}>
            <ExperienceCard experience={e} />
          </li>
        ))}
      </ul>
    </section>
  );
}
