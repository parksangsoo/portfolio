import type { ProjectSlug } from "./projects";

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
  { id: "impact", label: "핵심 성과", short: "성과" },
  { id: "about", label: "소개", short: "소개" },
  { id: "projects", label: "프로젝트", short: "프로젝트" },
  { id: "skills", label: "기술 스택", short: "기술" },
  { id: "contact", label: "연락처", short: "연락처" },
];

/** 핵심 성과 카드. 수치는 프로젝트 구현 내용에 있는 값과 같다. */
export type ImpactMetric = {
  /** 이동할 구현 내용의 id */
  target: string;
  project: ProjectSlug;
  label: string;
  /** 개선 전 값. 없으면 단일 수치로 표시 */
  before?: { text: string; value: number };
  after: { prefix?: string; value: number; decimals?: number; unit: string; suffix?: string };
  delta?: string;
  condition: string;
  visual: "bars" | "signal" | "dots";
};

export const impactMetrics: ImpactMetric[] = [
  {
    target: "fleet-sse",
    project: "fleet",
    label: "SOS·돌발 이벤트 수신",
    after: { value: 1, unit: "초", suffix: " 이내" },
    delta: "끊김·재시작 후에도 목록 일치",
    condition: "진행 중 약 50건 조건에서 이벤트 15회 발생, 서버 발생 시각과 수신 시각 비교",
    visual: "signal",
  },
  {
    target: "fleet-map",
    project: "fleet",
    label: "지도 조작 후 화면 안정화",
    before: { text: "약 6초", value: 6 },
    after: { value: 2, unit: "초" },
    condition: "운행 차량 약 205대 조건, Chrome Performance로 측정",
    visual: "bars",
  },
  {
    target: "fleet-domain",
    project: "fleet",
    label: "도메인 간 직접 참조",
    before: { text: "28곳", value: 28 },
    after: { value: 0, unit: "곳" },
    delta: "순환 참조 3쌍도 0으로",
    condition: "12개 도메인 기준, 새 위반은 ESLint 에러로 차단",
    visual: "dots",
  },
  {
    target: "order-menu",
    project: "order",
    label: "식자재 메뉴 진입 시간",
    before: { text: "10초", value: 10 },
    after: { value: 3, unit: "초" },
    delta: "약 70% 단축",
    condition: "업장 98곳, 업장별 창고 2개·품목 50개 조건에서 전후 각 20회 평균",
    visual: "bars",
  },
  {
    target: "order-select",
    project: "order",
    label: "업장·납품 예정일 선택 반응",
    before: { text: "약 10초", value: 10 },
    after: { value: 1.5, decimals: 1, unit: "초" },
    delta: "약 85% 단축",
    condition: "해당 값을 쓰는 화면 요소 103곳이 함께 떠 있는 상태에서 측정",
    visual: "bars",
  },
  {
    target: "vessel-zoom",
    project: "vessel",
    label: "확대 한 번의 항적 군집 계산",
    before: { text: "60회", value: 60 },
    after: { value: 5, unit: "회" },
    delta: "92% 감소",
    condition: "항적 포인트 5,000개 기준, 줌 2 → 6 확대(60프레임)",
    visual: "bars",
  },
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
