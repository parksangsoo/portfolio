import type { CSSProperties } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import { projects } from "@/data/projects";
import { skillGroups, toolGroups } from "@/data/site";

export default function Skills() {
  return (
    <section id="skills" className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <SectionHeading
        eyebrow="Skills"
        label="기술 스택"
        title={
          <>
            어떤 기술을 <span className="text-grad">어디에</span> 썼는지
          </>
        }
        description="프로젝트별로 실제 사용한 기술을 표시했습니다."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        <div data-reveal className="card overflow-hidden lg:col-span-8">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="px-5 py-4 text-left text-xs font-medium text-fg/68 sm:px-7">
                  기술
                </th>
                {projects.map((project) => (
                  <th
                    key={project.slug}
                    scope="col"
                    className="w-[22%] px-2 py-4 text-center text-xs font-semibold sm:text-[13px]"
                    style={{ color: project.accent }}
                  >
                    {project.shortName}
                  </th>
                ))}
              </tr>
            </thead>
            {skillGroups.map((group) => (
              <tbody key={group.title}>
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={projects.length + 1}
                    className="bg-white/[0.045] px-5 py-2 text-left text-[11px] font-medium tracking-wider text-fg/68 sm:px-7"
                  >
                    {group.title}
                  </th>
                </tr>
                {group.items.map((item) => (
                  <tr key={item.label} className="border-t border-line/60 transition-colors hover:bg-white/[0.055]">
                    <th scope="row" className="px-5 py-3 text-left font-medium text-fg/96 sm:px-7">
                      {item.label}
                    </th>
                    {projects.map((project) => {
                      const used = project.techStack.some((tech) => item.names.includes(tech));
                      return (
                        <td key={project.slug} className="px-2 py-3 text-center">
                          {used ? (
                            <span
                              className="inline-block size-2.5 rounded-full bg-(--pa) shadow-[0_0_10px_var(--pa)]"
                              style={{ "--pa": project.accent } as CSSProperties}
                            >
                              <span className="sr-only">사용</span>
                            </span>
                          ) : (
                            <span className="inline-block h-px w-2.5 bg-fg/21" aria-hidden="true" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <div data-reveal className="card spot divide-y divide-line">
            {toolGroups.map((group) => (
              <div key={group.title} className="p-6">
                <h3 className="text-sm font-semibold text-fg/78">{group.title}</h3>
                <ul className="mt-3.5 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-line bg-white/[0.055] px-3 py-1 text-sm text-fg/94"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div
            data-reveal
            className="card spot flex-1 p-6"
            style={{ "--d": "120ms" } as CSSProperties}
          >
            <h3 className="text-sm font-semibold text-accent">이 포트폴리오</h3>
            <p className="mt-3 text-sm leading-relaxed text-fg/85">
              Next.js·React·TypeScript·Tailwind CSS로 만들었습니다. 첫 화면의 지도는
              이미지가 아니라 SVG 애니메이션이고, 스크롤 등장 효과와 숫자 카운트는 React
              상태 없이 처리해 스크롤 중 리렌더링이 없습니다.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
