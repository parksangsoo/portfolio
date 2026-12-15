import Link from "next/link";
import { projects } from "@/data/projects";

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
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className="group flex flex-col rounded-xl border border-border bg-background p-6 transition hover:border-accent"
            >
              <div className="h-32 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5" />
              <h3 className="mt-4 text-lg font-semibold">{project.name}</h3>
              <p className="mt-2 flex-1 whitespace-pre-line text-sm text-foreground/70">
                {project.intro.split("\n")[0]}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.techStack.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full bg-muted px-2.5 py-1 text-xs text-foreground/70"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
              <span className="mt-4 text-sm font-medium text-accent">
                자세히 보기 →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
