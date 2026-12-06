import { data } from "@/lib/data";
import { CalendarIcon, CloudIcon, ShieldIcon, TagIcon } from "@/components/icons";

const ICONS = [ShieldIcon, CalendarIcon, TagIcon, CloudIcon];

export function Why() {
  return (
    <section className="mx-auto w-full max-w-[1248px] px-6 pt-16 sm:pt-24">
      <h2 className="display mb-8 text-[40px] sm:text-[46px] lg:text-[54px]">Why Greedy Adventures</h2>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
        {data.company.promises.map((p, i) => {
          const Icon = ICONS[i % ICONS.length];
          return (
            <li key={p.title}>
              <span className="grid size-11 place-items-center rounded-xl border border-line text-ink">
                <Icon size={20} />
              </span>
              <p className="mt-3.5 text-[15px] font-semibold">{p.title}</p>
              <p className="mt-0.5 text-[13.5px] text-muted">{p.text}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
