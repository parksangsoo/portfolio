import type { CSSProperties } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import { projects } from "@/data/projects";
import { aboutParagraphs, workSteps } from "@/data/site";

const AXIS_START_YEAR = 2022;
const AXIS_YEARS = [2022, 2023, 2024, 2025, 2026];
const AXIS_MONTHS = AXIS_YEARS.length * 12;

/** "2025.10" → 2022년 1월부터 센 개월 수 */
function monthIndex(yearMonth: string): number {
  const [year, month] = yearMonth.trim().split(".").map(Number);
  return (year - AXIS_START_YEAR) * 12 + (month - 1);
}

function periodRange(period: string) {
  const [from, to] = period.split("~");
  const start = monthIndex(from);
  const end = monthIndex(to) + 1;
  return {
    start,
    left: (start / AXIS_MONTHS) * 100,
    width: (end - start) / AXIS_MONTHS,
  };
}

export default function About() {
  const timeline = projects
    .map((project) => ({ project, range: periodRange(project.period) }))
    .sort((a, b) => a.range.start - b.range.start);

  return (
    <section id="about" className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <SectionHeading
        eyebrow="About"
        label="소개"
        title={
          <>
            문제를 <span className="text-grad">측정</span>으로 좁히고
            <br className="max-sm:hidden" /> 수치로 검증합니다
          </>
        }
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        <div data-reveal className="space-y-5 lg:col-span-7 lg:pr-6">
          {aboutParagraphs.map((paragraph, index) => (
            <p
              key={paragraph}
              className={
                index === 0
                  ? "text-lg leading-relaxed font-medium text-fg sm:text-xl"
                  : "leading-[1.85] text-fg/85"
              }
            >
              {paragraph}
            </p>
          ))}
        </div>

        <div
          data-reveal
          className="card p-6 sm:p-7 lg:col-span-5"
          style={{ "--d": "120ms" } as CSSProperties}
        >
          <div className="flex items-baseline justify-between">
            <h3 className="text-sm font-semibold">프로젝트 기간</h3>
            <p className="font-mono text-xs text-fg/68">2022 — 2026</p>
          </div>

          <div className="relative mt-6">
            <div className="grid grid-cols-5" aria-hidden="true">
              {AXIS_YEARS.map((year) => (
                <span
                  key={year}
                  className="border-l border-line pb-2 pl-1.5 font-mono text-[10px] text-fg/65"
                >
                  {year}
                </span>
              ))}
            </div>
            <ul className="space-y-5 border-l border-line pt-3 pb-1">
              {timeline.map(({ project, range }, index) => (
                <li key={project.slug} style={{ "--pa": project.accent } as CSSProperties}>
                  <div className="relative h-2.5 rounded-full bg-white/[0.07]">
                    <div
                      className="bar-fill absolute inset-y-0 rounded-full bg-(--pa) shadow-[0_0_14px_color-mix(in_oklab,var(--pa)_60%,transparent)]"
                      style={
                        {
                          left: `${range.left}%`,
                          "--w": range.width,
                          "--d": `${index * 140}ms`,
                        } as CSSProperties
                      }
                    />
                  </div>
                  <a
                    href={`#${project.slug}`}
                    className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 pl-2 text-sm transition hover:text-(--pa)"
                  >
                    <span className="font-medium">{project.name}</span>
                    <span className="font-mono text-[11px] text-fg/72">{project.period}</span>
                  </a>
                  {project.periodNote && (
                    <p className="pl-2 text-[11px] text-fg/65">{project.periodNote}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="sr-only">일하는 방식</h3>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {workSteps.map((step, index) => (
            <li
              key={step.title}
              data-reveal
              className="card spot p-6"
              style={{ "--d": `${index * 80}ms` } as CSSProperties}
            >
              <p className="font-mono text-xs text-accent">
                {String(index + 1).padStart(2, "0")}
              </p>
              <p className="mt-4 font-semibold">{step.title}</p>
              <p className="mt-2.5 text-sm leading-relaxed text-fg/78">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
