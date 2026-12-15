import HeroBackground from "./HeroBackground";

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <HeroBackground />
      <div className="relative mx-auto flex max-w-5xl flex-col gap-6 px-6 pb-24 pt-28">
        <p className="font-mono text-sm text-[#ffb48a]">안녕하세요,</p>
        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          실시간 데이터와 성능 개선에 집중하는
          <br />
          프론트엔드 개발자 <span className="text-[#ffb48a]">OOO</span>입니다.
        </h1>
        <p className="max-w-2xl text-lg text-white/75">
          관제 대시보드부터 사내 운영 도구까지, 아키텍처 설계와 렌더링 성능
          최적화로 실제 운영 환경에서 체감되는 변화를 만드는 데 집중합니다.
        </p>
        <div className="flex gap-4 pt-2">
          <a
            href="#projects"
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
          >
            프로젝트 보기
          </a>
          <a
            href="#contact"
            className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
          >
            연락하기
          </a>
        </div>
      </div>
    </section>
  );
}
