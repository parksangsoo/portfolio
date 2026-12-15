export default function Hero() {
  return (
    <section
      id="top"
      className="mx-auto flex max-w-5xl flex-col gap-6 px-6 pb-24 pt-28"
    >
      <p className="font-mono text-sm text-accent">안녕하세요,</p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        실시간 데이터와 성능 개선에 집중하는
        <br />
        프론트엔드 개발자 <span className="text-accent">박상수</span>입니다.
      </h1>
      <div className="flex gap-4 pt-2">
        <a
          href="#projects"
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
        >
          프로젝트 보기
        </a>
        <a
          href="#contact"
          className="rounded-full border border-border px-5 py-2.5 text-sm font-medium transition hover:bg-muted"
        >
          연락하기
        </a>
      </div>
    </section>
  );
}
