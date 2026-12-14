export type Project = {
  slug: string;
  name: string;
  summary: string;
  tags: string[];
  period: string;
  role: string;
  issue: string;
  solution: string[];
  result: string[];
};

export const projects: Project[] = [
  {
    slug: "realtime-dashboard",
    name: "실시간 관제 대시보드",
    summary:
      "SSE 기반 실시간 데이터 반영과 지도 렌더링 최적화를 적용한 관제 시스템. (상세 내용 추후 작성)",
    tags: ["Next.js", "SSE", "Mapbox"],
    period: "0000.00 ~ 0000.00",
    role: "프론트엔드 설계·구현 (자세한 기여 범위는 추후 작성)",
    issue: "(이 프로젝트에서 어떤 문제가 있었는지 추후 작성)",
    solution: ["(해결 단계 1 — 추후 작성)", "(해결 단계 2 — 추후 작성)"],
    result: ["(성과 — 추후 작성)"],
  },
  {
    slug: "internal-ops-tool",
    name: "사내 운영 도구",
    summary:
      "렌더링 성능 개선을 통해 체감 속도를 크게 단축한 내부 운영 앱. (상세 내용 추후 작성)",
    tags: ["React", "React Query"],
    period: "0000.00 ~ 0000.00",
    role: "프론트엔드 설계·구현 (자세한 기여 범위는 추후 작성)",
    issue: "(이 프로젝트에서 어떤 문제가 있었는지 추후 작성)",
    solution: ["(해결 단계 1 — 추후 작성)", "(해결 단계 2 — 추후 작성)"],
    result: ["(성과 — 추후 작성)"],
  },
  {
    slug: "domain-architecture",
    name: "도메인 분리 아키텍처",
    summary:
      "기능 단위 폴더 구조와 의존성 규칙으로 변경 영향 범위를 통제한 프로젝트. (상세 내용 추후 작성)",
    tags: ["Architecture", "ESLint"],
    period: "0000.00 ~ 0000.00",
    role: "프론트엔드 설계·구현 (자세한 기여 범위는 추후 작성)",
    issue: "(이 프로젝트에서 어떤 문제가 있었는지 추후 작성)",
    solution: ["(해결 단계 1 — 추후 작성)", "(해결 단계 2 — 추후 작성)"],
    result: ["(성과 — 추후 작성)"],
  },
];
