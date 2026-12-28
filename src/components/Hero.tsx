import type { CSSProperties } from "react";
import LiveHero from "@/components/hero/LiveMap";
import { projects } from "@/data/projects";
import { site } from "@/data/site";

export default function Hero() {
  return (
    <LiveHero>
      <p
        className="inline-flex animate-rise items-center gap-2.5 rounded-full border border-line bg-surface/80 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.14em] text-fg/85 uppercase backdrop-blur"
        style={{ animationDelay: "60ms" }}
      >
        <span className="size-1.5 rounded-full bg-fresh shadow-[0_0_10px_var(--fresh)]" />
        {site.role} · React · Next.js
      </p>

      <h1
        className="mt-6 animate-rise text-[clamp(1.75rem,8.6vw,2.25rem)] leading-[1.16] font-extrabold tracking-[-0.03em] sm:text-5xl sm:leading-[1.14] lg:text-6xl lg:leading-[1.12] xl:text-[4rem]"
        style={{ animationDelay: "140ms" }}
      >
        <span className="block">
          복잡한 <span className="text-grad">실시간 데이터</span>를
        </span>
        <span className="block">안정적으로 다루는</span>
        <span className="block">프론트엔드 개발자 {site.name}</span>
      </h1>

      <p
        className="mt-6 max-w-xl animate-rise text-base leading-relaxed text-fg/85 sm:text-lg"
        style={{ animationDelay: "240ms" }}
      >
        확장 가능한 프론트엔드 구조를 설계하고, 문제를 직접 측정해 원인을 찾은 뒤
        수치로 검증합니다. React·Next.js를 주로 사용하며 4년 3개월간 3개의
        프로젝트에 참여했습니다.
      </p>

      <ul
        className="mt-8 flex animate-rise flex-wrap gap-2"
        style={{ animationDelay: "340ms" }}
        aria-label="지도 범례이자 프로젝트 바로가기"
      >
        {projects.map((project) => (
          <li key={project.slug}>
            <a
              href={`#${project.slug}`}
              className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-2 text-[13px] text-fg/91 backdrop-blur transition hover:border-(--pa)/60 hover:text-fg sm:text-sm"
              style={{ "--pa": project.accent } as CSSProperties}
            >
              <span className="size-2 rounded-full bg-(--pa) shadow-[0_0_12px_var(--pa)]" />
              <span className="sm:hidden">{project.shortName}</span>
              <span className="hidden sm:inline">{project.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </LiveHero>
  );
}
