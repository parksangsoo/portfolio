export default function About() {
  return (
    <section id="about" className="border-t border-border">
      <div className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="text-sm font-mono text-accent">소개</h2>
        <p className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight">
          문제의 원인을 끝까지 좁혀가며, 운영 환경에서 검증된 해결책을
          만드는 개발자입니다.
        </p>
        <p className="mt-4 max-w-2xl text-foreground/70">
          관제 대시보드부터 사내 운영 도구까지, React·Next.js를 주로 사용해
          4년 3개월간 3개의 프로젝트에서 아키텍처 설계와 렌더링 성능 최적화로
          실제 운영 환경에서 체감되는 변화를 만들어왔습니다. (자기소개 내용은
          추후 이력서 기반으로 채울 예정입니다. 실시간 데이터 처리, 아키텍처
          설계, 렌더링·상태 관리 최적화 경험을 중심으로 작성됩니다.)
        </p>
      </div>
    </section>
  );
}
