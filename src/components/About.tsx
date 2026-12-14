const stats = [
  { label: "실무 경력", value: "N년" },
  { label: "참여 프로젝트", value: "N건" },
  { label: "주 사용 스택", value: "React/Next.js" },
];

export default function About() {
  return (
    <section id="about" className="border-t border-border bg-muted/50">
      <div className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="text-sm font-mono text-accent">소개</h2>
        <p className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight">
          문제의 원인을 끝까지 좁혀가며, 운영 환경에서 검증된 해결책을
          만드는 개발자입니다.
        </p>
        <p className="mt-4 max-w-2xl text-foreground/70">
          (자기소개 내용은 추후 이력서 기반으로 채울 예정입니다. 실시간
          데이터 처리, 아키텍처 설계, 렌더링·상태 관리 최적화 경험을
          중심으로 작성됩니다.)
        </p>
        <dl className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-background p-6"
            >
              <dt className="text-sm text-foreground/60">{stat.label}</dt>
              <dd className="mt-1 text-2xl font-bold">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
