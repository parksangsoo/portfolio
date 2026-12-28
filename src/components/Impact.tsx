import type { CSSProperties } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";
import { projects } from "@/data/projects";
import { impactMetrics, type ImpactMetric } from "@/data/site";

const DOT_COUNT = 28;

function Visual({ metric }: { metric: ImpactMetric }) {
  if (metric.visual === "signal") {
    return (
      <div className="mt-7">
        <div className="flex items-center justify-between text-[11px] text-fg/50">
          <span>서버에서 발생</span>
          <span>상황판에서 수신</span>
        </div>
        <div className="relative mx-1 mt-3 h-px bg-fg/15">
          <span className="absolute top-1/2 left-0 size-2 -translate-1/2 rounded-full bg-fg/40" />
          <span className="absolute top-1/2 left-full size-2 -translate-1/2 rounded-full bg-(--pa)" />
          <span className="absolute top-1/2 size-2 -translate-1/2 animate-signal rounded-full bg-(--pa) shadow-[0_0_14px_2px_var(--pa)]" />
        </div>
      </div>
    );
  }

  if (metric.visual === "dots") {
    return (
      <div className="mt-7 grid grid-cols-14 gap-1.5" aria-hidden="true">
        {Array.from({ length: DOT_COUNT }, (_, index) => (
          <span
            key={index}
            className="dot-off aspect-square rounded-full"
            style={{ "--i": index } as CSSProperties}
          />
        ))}
      </div>
    );
  }

  const before = metric.before?.value ?? metric.after.value;
  const ratio = before > 0 ? Math.max(metric.after.value / before, 0.02) : 1;
  return (
    <div className="mt-7 space-y-2" aria-hidden="true">
      <div className="flex items-center gap-3">
        <span className="w-4 text-[11px] text-fg/45">전</span>
        <div className="h-1.5 flex-1 rounded-full bg-white/5">
          <div className="bar-fill h-full rounded-full bg-fg/25" />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="w-4 text-[11px] text-fg/45">후</span>
        <div className="h-1.5 flex-1 rounded-full bg-white/5">
          <div
            className="bar-fill h-full rounded-full bg-(--pa) shadow-[0_0_12px_var(--pa)]"
            style={{ "--w": ratio, "--d": "250ms" } as CSSProperties}
          />
        </div>
      </div>
    </div>
  );
}

export default function Impact() {
  return (
    <section id="impact" className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <SectionHeading
        eyebrow="Impact"
        label="핵심 성과"
        title={
          <>
            숫자로 확인한 <span className="text-grad">개선</span>
          </>
        }
        description="세 프로젝트에서 확인한 개선 전후 수치입니다. 카드를 누르면 해당 구현 내용으로 이동합니다."
      />

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {impactMetrics.map((metric, index) => {
          const project = projects.find((item) => item.slug === metric.project);
          if (!project) return null;
          const decimals = metric.after.decimals ?? 0;
          return (
            <li
              key={metric.target}
              data-reveal
              style={{ "--d": `${(index % 3) * 90}ms`, "--pa": project.accent } as CSSProperties}
            >
              <a
                href={`#${metric.target}`}
                className="card spot group flex h-full flex-col p-6 transition-[border-color,translate] duration-300 hover:-translate-y-1 hover:border-(--pa)/45 sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-fg/60">
                    <span className="size-1.5 rounded-full bg-(--pa) shadow-[0_0_10px_var(--pa)]" />
                    {project.shortName}
                  </span>
                  <ArrowUpRight className="size-4 text-fg/30 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--pa)" />
                </div>

                <p className="mt-6 text-sm text-fg/70">{metric.label}</p>
                <p className="mt-2.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  {metric.before && (
                    <>
                      <span className="text-xl font-semibold text-fg/40 tabular-nums">
                        {metric.before.text}
                      </span>
                      <ArrowRight className="size-4 self-center text-fg/30" />
                    </>
                  )}
                  <span className="text-[2.75rem] leading-none font-extrabold tracking-[-0.03em] text-(--pa) tabular-nums [text-shadow:0_0_34px_color-mix(in_oklab,var(--pa)_50%,transparent)]">
                    {metric.before ? (
                      <span
                        data-count-to={metric.after.value}
                        data-count-from={metric.before.value}
                        data-count-decimals={decimals}
                      >
                        {metric.after.value.toFixed(decimals)}
                      </span>
                    ) : (
                      metric.after.value.toFixed(decimals)
                    )}
                    <span className="ml-0.5 text-2xl font-bold tracking-normal">
                      {metric.after.unit}
                      {metric.after.suffix}
                    </span>
                  </span>
                </p>
                {metric.delta && (
                  <p className="mt-3">
                    <span className="inline-block rounded-full border border-(--pa)/30 bg-(--pa)/10 px-2.5 py-1 text-xs font-medium text-(--pa)">
                      {metric.delta}
                    </span>
                  </p>
                )}

                <div className="mt-auto">
                  <Visual metric={metric} />
                  <p className="mt-6 min-h-[2.4rem] text-xs leading-relaxed text-fg/45">
                    {metric.condition}
                  </p>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
