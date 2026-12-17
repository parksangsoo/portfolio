import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { projects } from "@/data/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function ProjectDetailPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <>
      <Nav />
      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-6 py-16">
          <Link
            href="/#projects"
            className="text-sm text-foreground/60 transition hover:text-accent"
          >
            ← 프로젝트 목록
          </Link>

          <h1 className="mt-4 text-3xl font-bold tracking-tight">
            {project.name}
          </h1>
          <p className="mt-2 text-sm text-foreground/60">
            {project.period} · {project.teamSize}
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

          <p className="mt-6 whitespace-pre-line text-foreground/80">
            {project.intro}
          </p>

          {project.screenshots.length > 0 && (
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {project.screenshots.map((shot, index) =>
                shot.src ? (
                  <figure key={index}>
                    <Image
                      src={shot.src}
                      alt={shot.caption}
                      width={640}
                      height={400}
                      className="w-full rounded-lg border border-border object-cover"
                    />
                    <figcaption className="mt-2 text-xs text-foreground/60">
                      {shot.caption}
                    </figcaption>
                  </figure>
                ) : (
                  <figure key={index}>
                    <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-border bg-muted text-xs text-foreground/40">
                      스크린샷 자리
                    </div>
                    <figcaption className="mt-2 text-xs text-foreground/60">
                      {shot.caption}
                    </figcaption>
                  </figure>
                ),
              )}
            </div>
          )}

          <div className="mt-12 space-y-8">
            <h2 className="text-sm font-mono text-accent">주요 구현 내용</h2>
            {project.highlights.map((highlight, index) => (
              <div
                key={index}
                className="rounded-xl border border-border bg-background p-6"
              >
                <h3 className="text-lg font-semibold">
                  {index + 1}. {highlight.title}
                </h3>
                <dl className="mt-4 space-y-3 text-sm">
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
              </div>
            ))}
          </div>

          <div className="mt-12">
            <h2 className="text-sm font-mono text-accent">
              회고 / 아쉬웠던 점
            </h2>
            <p className="mt-3 whitespace-pre-line text-foreground/80">
              {project.retrospective}
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
