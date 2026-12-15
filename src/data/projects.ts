export type Highlight = {
  title: string;
  problem: string;
  solution: string;
  result: string;
};

export type Screenshot = {
  src: string;
  caption: string;
};

export type Project = {
  slug: string;
  name: string;
  techStack: string[];
  period: string;
  teamSize: string;
  intro: string;
  screenshots: Screenshot[];
  highlights: Highlight[];
  retrospective: string;
};

const placeholderHighlights: Highlight[] = [
  {
    title: "(주요 구현 1 제목 — 추후 작성)",
    problem: "(문제 — 추후 작성)",
    solution: "(해결 — 추후 작성)",
    result: "(결과 — 추후 작성)",
  },
  {
    title: "(주요 구현 2 제목 — 추후 작성)",
    problem: "(문제 — 추후 작성)",
    solution: "(해결 — 추후 작성)",
    result: "(결과 — 추후 작성)",
  },
  {
    title: "(주요 구현 3 제목 — 추후 작성)",
    problem: "(문제 — 추후 작성)",
    solution: "(해결 — 추후 작성)",
    result: "(결과 — 추후 작성)",
  },
];

const placeholderScreenshots: Screenshot[] = [
  { src: "", caption: "(스크린샷 1 — 추후 작성)" },
  { src: "", caption: "(스크린샷 2 — 추후 작성)" },
];

export const projects: Project[] = [
  {
    slug: "realtime-dashboard",
    name: "실시간 관제 대시보드",
    techStack: ["Next.js", "TypeScript", "SSE", "Mapbox"],
    period: "0000.00 ~ 0000.00",
    teamSize: "(인원 — 추후 작성)",
    intro:
      "SSE 기반 실시간 데이터 반영과 지도 렌더링 최적화를 적용한 관제 시스템입니다.\n(두 번째 소개 줄 — 추후 작성)",
    screenshots: placeholderScreenshots,
    highlights: placeholderHighlights,
    retrospective: "(회고·아쉬웠던 점 — 추후 작성)",
  },
  {
    slug: "internal-ops-tool",
    name: "사내 운영 도구",
    techStack: ["React", "React Query"],
    period: "0000.00 ~ 0000.00",
    teamSize: "(인원 — 추후 작성)",
    intro:
      "렌더링 성능 개선을 통해 체감 속도를 크게 단축한 내부 운영 앱입니다.\n(두 번째 소개 줄 — 추후 작성)",
    screenshots: placeholderScreenshots,
    highlights: placeholderHighlights,
    retrospective: "(회고·아쉬웠던 점 — 추후 작성)",
  },
  {
    slug: "domain-architecture",
    name: "도메인 분리 아키텍처",
    techStack: ["Architecture", "ESLint"],
    period: "0000.00 ~ 0000.00",
    teamSize: "(인원 — 추후 작성)",
    intro:
      "기능 단위 폴더 구조와 의존성 규칙으로 변경 영향 범위를 통제한 프로젝트입니다.\n(두 번째 소개 줄 — 추후 작성)",
    screenshots: placeholderScreenshots,
    highlights: placeholderHighlights,
    retrospective: "(회고·아쉬웠던 점 — 추후 작성)",
  },
];
