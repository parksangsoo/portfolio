const projects = [
  {
    name: "실시간 관제 대시보드",
    description:
      "SSE 기반 실시간 데이터 반영과 지도 렌더링 최적화를 적용한 관제 시스템. (상세 내용 추후 작성)",
    tags: ["Next.js", "SSE", "Mapbox"],
  },
  {
    name: "사내 운영 도구",
    description:
      "렌더링 성능 개선을 통해 체감 속도를 크게 단축한 내부 운영 앱. (상세 내용 추후 작성)",
    tags: ["React", "React Query"],
  },
  {
    name: "도메인 분리 아키텍처",
    description:
      "기능 단위 폴더 구조와 의존성 규칙으로 변경 영향 범위를 통제한 프로젝트. (상세 내용 추후 작성)",
    tags: ["Architecture", "ESLint"],
  },
];

export default function Projects() {
  return (
    <section id="projects" className="border-t border-border bg-muted/50">
      <div className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="text-sm font-mono text-accent">프로젝트</h2>
        <p className="mt-3 text-2xl font-semibold tracking-tight">
          진행한 프로젝트
        </p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.name}
              className="flex flex-col rounded-xl border border-border bg-background p-6"
            >
              <div className="h-32 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5" />
              <h3 className="mt-4 text-lg font-semibold">{project.name}</h3>
              <p className="mt-2 flex-1 text-sm text-foreground/70">
                {project.description}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full bg-muted px-2.5 py-1 text-xs text-foreground/70"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
