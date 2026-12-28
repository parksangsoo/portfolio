import ProjectShowcase from "@/components/project/ProjectShowcase";
import SectionHeading from "@/components/ui/SectionHeading";
import { projects } from "@/data/projects";

export default function Projects() {
  const caseCount = projects.reduce((sum, project) => sum + project.highlights.length, 0);

  return (
    <section id="projects" className="mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
      <SectionHeading
        eyebrow="Projects"
        label="프로젝트"
        title={
          <>
            {projects.length}개 프로젝트, <span className="text-grad">{caseCount}개의 문제 해결</span>
          </>
        }
        description="프로젝트마다 주요 화면과 구현 내용을 문제 → 해결 → 결과 순서로 정리했습니다. 성능 개선뿐 아니라 구조 설계, 기능 구현, 운영 중 고친 문제까지 담았습니다. 목록에서 항목을 고르면 내용이 바뀌고, 항목마다 직접 눌러 볼 수 있는 데모가 있습니다."
      />

      <div className="mt-20 space-y-32">
        {projects.map((project) => (
          <ProjectShowcase key={project.slug} project={project} />
        ))}
      </div>
    </section>
  );
}
