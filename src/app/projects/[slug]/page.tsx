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
            {project.period} · {project.role}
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

          <div className="mt-10 space-y-10">
            <div>
              <h2 className="text-sm font-mono text-accent">이슈</h2>
              <p className="mt-3 text-foreground/80">{project.issue}</p>
            </div>

            <div>
              <h2 className="text-sm font-mono text-accent">해결</h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-foreground/80">
                {project.solution.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </div>

            <div>
              <h2 className="text-sm font-mono text-accent">성과</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-foreground/80">
                {project.result.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
