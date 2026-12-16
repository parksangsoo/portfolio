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
        문제의 원인을 끝까지 좁혀가며, 운영 환경에서 검증된 해결책을
        만드는 개발자입니다.
      </p>
      <p className="max-w-2xl text-foreground/70">
        실시간 차량 관제 대시보드에서는 실시간 데이터 반영(SSE)과 지도 렌더링
        성능을 개선했고, 식자재 주문 서비스와 선박 통신 모니터링 콘솔에서는
        화면 전체로 번지는 리렌더링 범위를 좁히고 지도 기능의 오류를
        해결했습니다. React·Next.js를 주로 사용하며 4년 3개월간 3개의
        프로젝트에 참여했습니다.
      </p>
    </section>
  );
}
