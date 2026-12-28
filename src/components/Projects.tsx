import ProjectShowcase from "@/components/project/ProjectShowcase";
import SectionHeading from "@/components/ui/SectionHeading";
import { projects } from "@/data/projects";

export default function Projects() {
  return (
    <section id="projects" className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <SectionHeading eyebrow="Projects" label="프로젝트" />

      <div className="mt-12 space-y-32">
        {projects.map((project) => (
          <ProjectShowcase key={project.slug} project={project} />
        ))}
      </div>
    </section>
  );
}
