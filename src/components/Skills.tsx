import type { CSSProperties } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import { skillGroups, toolGroups } from "@/data/site";

type Group = { title: string; items: string[] };

/** 그룹 이름과 그 그룹의 기술을 한 칸씩 나눠 보여 주는 상자. 옆 상자와 높이가 다르면 칸들이 남는 높이를 나눠 가진다 */
function GroupCard({
  groups,
  className,
  delay,
}: {
  groups: Group[];
  className: string;
  delay?: string;
}) {
  return (
    <div
      data-reveal
      className={`card spot flex flex-col divide-y divide-line ${className}`}
      style={delay ? ({ "--d": delay } as CSSProperties) : undefined}
    >
      {groups.map((group) => (
        <div key={group.title} className="flex-1 p-6">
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
  );
}

export default function Skills() {
  return (
    <section id="skills" className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <SectionHeading eyebrow="Skills" label="기술 스택" />

      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        <GroupCard groups={skillGroups} className="lg:col-span-7" />
        <GroupCard groups={toolGroups} className="lg:col-span-5" delay="120ms" />
      </div>
    </section>
  );
}
