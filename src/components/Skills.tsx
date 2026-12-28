import SectionHeading from "@/components/ui/SectionHeading";
import { skillGroups } from "@/data/site";

export default function Skills() {
  return (
    <section id="skills" className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <SectionHeading eyebrow="Skills" label="기술 스택" />

      <div
        data-reveal
        className="card spot mt-12 grid gap-x-8 gap-y-9 p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4"
      >
        {skillGroups.map((group) => (
          <div key={group.title}>
            <h3 className="text-sm font-semibold text-fg/78">{group.title}</h3>
            <ul className="mt-3.5 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-line bg-fg/[0.03] px-3 py-1 text-sm text-fg/94"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
