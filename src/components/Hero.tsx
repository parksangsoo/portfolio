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
      <p className="max-w-2xl text-lg text-foreground/75">
        사용자가 체감하는 속도와 안정성의 차이를 만드는 일에 집중합니다.
      </p>
    </section>
  );
}
