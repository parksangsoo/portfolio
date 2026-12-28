import type { CSSProperties, ReactNode } from "react";
import CaseExplorer from "@/components/project/CaseExplorer";
import ScreenGallery from "@/components/project/ScreenGallery";
import type { Project, RetroNode } from "@/data/projects";

function SubHeading({ children, count }: { children: ReactNode; count?: number }) {
  return (
    <div data-reveal className="flex items-center gap-4">
      <h4 className="text-lg font-bold tracking-[-0.01em]">{children}</h4>
      {count !== undefined && (
        <span className="rounded-full bg-(--pa)/12 px-2 py-0.5 font-mono text-[11px] font-semibold text-(--pa)">
          {count}
        </span>
      )}
      <span className="h-px flex-1 bg-linear-to-r from-line to-transparent" />
    </div>
  );
}

function RetroList({ nodes, depth = 0 }: { nodes: RetroNode[]; depth?: number }) {
  return (
    <ul className={depth === 0 ? "space-y-6" : "mt-3 space-y-2.5"}>
      {nodes.map((node) => (
        <li
          key={node.text}
          className={
            depth === 0
              ? "border-l-2 border-(--pa)/60 pl-5"
              : "relative pl-5 before:absolute before:top-[0.8em] before:left-0.5 before:size-1.5 before:rounded-full before:bg-fg/32"
          }
        >
          <p
            className={
              depth === 0
                ? "leading-[1.75] font-semibold text-fg"
                : "leading-[1.75] text-fg/85"
            }
          >
            {node.text}
          </p>
          {node.children && <RetroList nodes={node.children} depth={depth + 1} />}
        </li>
      ))}
    </ul>
  );
}

export default function ProjectShowcase({ project }: { project: Project }) {
  return (
    <article
      id={project.slug}
      className="scroll-mt-24"
      style={{ "--pa": project.accent } as CSSProperties}
    >
      <header data-reveal className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 right-0 font-mono text-[10rem] leading-none font-bold text-transparent select-none [-webkit-text-stroke:1.5px_color-mix(in_oklab,var(--pa)_30%,transparent)] max-lg:hidden"
        >
          {project.index}
        </span>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="font-mono text-sm font-semibold text-(--pa)">{project.index}</span>
          <span className="h-px w-14 bg-(--pa)/50" />
          <span className="font-mono text-xs text-fg/75">{project.period}</span>
          {project.periodNote && (
            <span className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-fg/75">
              {project.periodNote}
            </span>
          )}
        </div>

        <h3 className="mt-5 text-3xl leading-tight font-bold tracking-[-0.025em] sm:text-[2.75rem]">
          {project.name}
        </h3>
        <p className="mt-5 max-w-3xl leading-[1.8] text-fg/88">{project.intro}</p>

        <dl className="mt-7 grid max-w-4xl gap-x-8 gap-y-5 sm:grid-cols-[5rem_1fr]">
          <dt className="pt-1 text-xs font-medium text-fg/68">역할</dt>
          <dd className="leading-[1.75] text-fg/91 max-sm:-mt-3">{project.role}</dd>
          <dt className="pt-1.5 text-xs font-medium text-fg/68">기술 스택</dt>
          <dd className="max-sm:-mt-3">
            <ul className="flex flex-wrap gap-1.5">
              {project.techStack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-line bg-white/[0.055] px-3 py-1 text-[13px] text-fg/91"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </dd>
        </dl>
      </header>

      <ul className="mt-9 grid gap-3 sm:grid-cols-3">
        {project.stats.map((stat, index) => (
          <li
            key={stat.label}
            data-reveal
            className="card spot flex items-baseline justify-between gap-4 px-5 py-4 sm:block sm:px-6 sm:py-5"
            style={{ "--d": `${index * 90}ms` } as CSSProperties}
          >
            <p className="shrink-0 text-xl font-extrabold tracking-[-0.02em] text-(--pa) [text-shadow:0_0_30px_color-mix(in_oklab,var(--pa)_45%,transparent)] sm:text-2xl">
              {stat.value}
            </p>
            <p className="text-right text-[13px] text-fg/78 sm:mt-1.5 sm:text-left sm:text-sm">{stat.label}</p>
          </li>
        ))}
      </ul>

      <div className="mt-14">
        <SubHeading>주요 화면</SubHeading>
        <div data-reveal className="mt-6">
          <ScreenGallery
            screens={project.screenshots}
            projectName={project.name}
            kind={project.screenKind}
          />
        </div>
      </div>

      <div className="mt-16">
        <SubHeading count={project.highlights.length}>주요 구현 내용</SubHeading>
        <div data-reveal className="mt-6">
          <CaseExplorer highlights={project.highlights} />
        </div>
      </div>

      <div className="mt-16">
        <SubHeading>회고</SubHeading>
        <div data-reveal className="card mt-6 p-6 sm:p-8">
          <RetroList nodes={project.retrospective} />
        </div>
      </div>
    </article>
  );
}
