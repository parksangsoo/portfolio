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
  { id: "skills", label: "기술 스택", short: "기술" },
  { id: "projects", label: "프로젝트", short: "프로젝트" },
  { id: "contact", label: "연락처", short: "연락처" },
];

export const aboutParagraphs = [
  "복잡한 실시간 데이터를 안정적으로 처리하고, 확장 가능한 프론트엔드 구조를 설계하는 4년 차 프론트엔드 개발자입니다.",
  "실시간 차량 관제 대시보드에서는 차량 위치와 SOS·돌발 이벤트를 보여주는 관제 상황판을 설계부터 운영까지 맡았습니다. WebSocket 대신 SSE를 제안해 이벤트를 1초 이내에 수신하게 했고, 지도를 움직인 뒤 화면이 안정되기까지 걸리던 시간을 약 6초에서 2초로 줄였습니다.",
  "식자재 주문 플랫폼에서는 전역 상태의 구독 범위를 좁혀 메뉴 진입 시간을 10초에서 3초로, 업장과 납품 예정일을 선택할 때의 반응 시간을 10초에서 1.5초로 줄였습니다.",
  "선박 위성통신 모니터링 콘솔에서는 선박이 지나온 경로를 확대할 때 화면을 붙잡던 계산 시간을 약 7초에서 0.58초로 줄여 끊김을 줄였고, 메뉴를 오갈수록 늘어나던 서버 요청을 10분당 6회에서 1회로 줄였습니다.",
];

export const skillGroups = [
  { title: "프레임워크·언어", items: ["React", "Next.js", "TypeScript"] },
  { title: "상태·데이터", items: ["Zustand", "Recoil", "TanStack Query"] },
  { title: "지도·시각화", items: ["Mapbox GL", "deck.gl", "Supercluster", "h3-js"] },
  { title: "UI", items: ["Mantine"] },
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
