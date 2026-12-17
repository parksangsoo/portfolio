import Image from "next/image";
import { projects } from "@/data/projects";

export default function Projects() {
  return (
    <section id="projects" className="border-t border-border">
      <div className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="text-sm font-mono text-accent">프로젝트</h2>
        <p className="mt-3 text-2xl font-semibold tracking-tight">
          진행한 프로젝트
        </p>

        <div className="mt-10 space-y-4">
          {projects.map((project) => {
            const [main, ...rest] = project.screenshots.filter((s) => s.src);
            return (
              <details
                key={project.slug}
                id={project.slug}
                className="group/p scroll-mt-24 rounded-2xl border border-border bg-background open:border-accent/50"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 p-6 [&::-webkit-details-marker]:hidden">
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight">
                      {project.name}
                    </h3>
                    <p className="mt-1 text-sm text-foreground/60">
                      {project.period} · {project.teamSize}
                    </p>
                    <p className="mt-3 text-sm text-foreground/80">
                      {project.intro.split("\n")[0]}
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {project.techStack.map((tech) => (
                        <li
                          key={tech}
                          className="rounded-full bg-muted px-2.5 py-1 text-xs text-foreground/70"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <span className="shrink-0 pt-1 text-sm text-foreground/50 group-open/p:hidden">
                    펼치기 ▾
                  </span>
                  <span className="hidden shrink-0 pt-1 text-sm text-accent group-open/p:inline">
                    접기 ▴
                  </span>
                </summary>
                <div className="border-t border-border px-6 pb-8 pt-2">
                {project.intro.split("\n").slice(1).join("\n").trim() && (
                  <p className="mt-6 whitespace-pre-line text-foreground/80">
                    {project.intro.split("\n").slice(1).join("\n").trim()}
                  </p>
                )}

                {main && (
                  <figure className="mt-8">
                    <Image
                      src={main.src}
                      alt={main.caption}
                      width={1600}
                      height={900}
                      className="h-auto w-full rounded-lg border border-border"
                    />
                    <figcaption className="mt-2 text-xs text-foreground/60">
                      {main.caption}
                    </figcaption>
                  </figure>
                )}
                {rest.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {rest.map((shot) => (
                      <figure key={shot.src}>
                        <Image
                          src={shot.src}
                          alt={shot.caption}
                          width={1600}
                          height={900}
                          className="h-auto w-full rounded-lg border border-border"
                        />
                        <figcaption className="mt-2 text-xs text-foreground/60">
                          {shot.caption}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )}

                <div className="mt-12">
                  <h4 className="text-sm font-mono text-accent">
                    주요 구현 내용
                  </h4>
                  <div className="mt-4 space-y-3">
                    {project.highlights.map((highlight, index) => (
                      <details
                        key={index}
                        className="group rounded-xl border border-border bg-background open:border-accent/50"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
                          <h5 className="text-base font-semibold">
                            {index + 1}. {highlight.title}
                          </h5>
                          <span className="shrink-0 text-xs text-foreground/50 group-open:hidden">
                            펼치기 ▾
                          </span>
                          <span className="hidden shrink-0 text-xs text-accent group-open:inline">
                            접기 ▴
                          </span>
                        </summary>
                        <dl className="space-y-3 border-t border-border px-5 pb-5 pt-4 text-sm">
                          <div>
                            <dt className="font-medium text-foreground/60">문제</dt>
                            <dd className="mt-1 text-foreground/80">
                              {highlight.problem}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-medium text-foreground/60">해결</dt>
                            <dd className="mt-1 text-foreground/80">
                              {highlight.solution}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-medium text-foreground/60">결과</dt>
                            <dd className="mt-1 text-foreground/80">
                              {highlight.result}
                            </dd>
                          </div>
                        </dl>
                      </details>
                    ))}

                    <details className="group rounded-xl border border-border bg-background open:border-accent/50">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
                        <h5 className="text-base font-semibold">
                          회고 / 아쉬웠던 점
                        </h5>
                        <span className="shrink-0 text-xs text-foreground/50 group-open:hidden">
                          펼치기 ▾
                        </span>
                        <span className="hidden shrink-0 text-xs text-accent group-open:inline">
                          접기 ▴
                        </span>
                      </summary>
                      <p className="whitespace-pre-wrap border-t border-border px-5 pb-5 pt-4 text-sm text-foreground/80">
                        {project.retrospective}
                      </p>
                    </details>
                  </div>
                </div>
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}
