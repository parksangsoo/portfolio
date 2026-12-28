export const site = {
  name: "박상수",
  role: "Frontend Developer",
  email: "park_ss0728@naver.com",
  github: "https://github.com/parksangsoo",
  githubLabel: "github.com/parksangsoo",
  linkedin: "https://www.linkedin.com/in/sangsoo-park-1a9338418/",
  linkedinLabel: "linkedin.com/in/sangsoo-park",
};

export const navLinks = [
  { id: "about", label: "소개", short: "소개" },
  { id: "projects", label: "프로젝트", short: "프로젝트" },
  { id: "skills", label: "기술 스택", short: "기술" },
  { id: "contact", label: "연락처", short: "연락처" },
];

export const aboutParagraphs = [
  "복잡한 실시간 데이터를 안정적으로 처리하고, 확장 가능한 프론트엔드 구조를 설계하는 4년 차 프론트엔드 개발자입니다.",
  "실시간 차량 관제 대시보드에서는 차량 위치와 SOS·돌발 이벤트를 보여주는 관제 상황판을 설계부터 운영까지 맡았습니다. WebSocket 대신 SSE를 제안해 이벤트를 1초 이내에 수신하게 했고, 관제 지도의 조작 후 안정 시간을 약 6초에서 2초로 줄였습니다.",
  "식자재 주문 플랫폼에서는 전역 상태의 구독 범위를 좁혀 메뉴 진입 시간을 10초에서 3초로 줄였고, 선박 위성통신 모니터링 콘솔에서는 확대 중 반복되던 항적 군집 계산을 60회에서 5회로 줄였습니다.",
];

export const workSteps = [
  {
    title: "측정으로 원인을 좁힙니다",
    body: "느리다는 느낌에서 멈추지 않고, Chrome Performance로 구간을 기록해 시간이 어디에 쓰이는지부터 확인합니다.",
  },
  {
    title: "대안을 비교해 고릅니다",
    body: "WebSocket과 SSE, 마이크로 프론트엔드와 FSD처럼 대안의 장단점을 비교하고 화면과 데이터의 성격에 맞는 쪽을 선택합니다.",
  },
  {
    title: "규칙과 테스트로 고정합니다",
    body: "재연결 로직은 Jest 테스트로, 도메인 참조 규칙은 ESLint 에러로 고정해 같은 문제가 다시 생기지 않게 합니다.",
  },
  {
    title: "전후를 수치로 확인합니다",
    body: "같은 조건에서 다시 측정해 개선 전과 후를 비교하고, 측정 조건을 함께 남깁니다.",
  },
];

/** 기술 × 프로젝트 표. names 중 하나가 프로젝트 기술 스택에 있으면 사용한 것으로 표시 */
export const skillGroups = [
  {
    title: "프레임워크·언어",
    items: [
      { label: "React", names: ["React"] },
      { label: "Next.js", names: ["Next.js"] },
      { label: "TypeScript", names: ["TypeScript"] },
    ],
  },
  {
    title: "상태·데이터",
    items: [
      { label: "Zustand", names: ["Zustand"] },
      { label: "Recoil", names: ["Recoil"] },
      { label: "TanStack Query", names: ["TanStack Query", "React Query"] },
    ],
  },
  {
    title: "지도·시각화",
    items: [
      { label: "Mapbox GL", names: ["Mapbox GL"] },
      { label: "deck.gl", names: ["deck.gl"] },
      { label: "Supercluster", names: ["Supercluster"] },
      { label: "h3-js", names: ["h3-js"] },
    ],
  },
  {
    title: "UI",
    items: [{ label: "Mantine", names: ["Mantine"] }],
  },
];

export const toolGroups = [
  { title: "테스트·품질", items: ["Jest", "React Testing Library", "ESLint", "Husky"] },
  { title: "빌드·배포·모니터링", items: ["Docker", "Jenkins", "Sentry"] },
  { title: "스타일·협업 도구", items: ["Tailwind CSS", "Git", "Jira", "Figma", "Claude Code"] },
];

export const marqueeItems = [
  "React",
  "Next.js",
  "TypeScript",
  "Zustand",
  "TanStack Query",
  "Recoil",
  "SSE",
  "Mapbox GL",
  "deck.gl",
  "Supercluster",
  "h3-js",
  "Mantine",
  "Tailwind CSS",
  "Jest",
  "ESLint",
  "Docker",
  "Jenkins",
  "Sentry",
];
