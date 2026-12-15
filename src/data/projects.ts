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

export const projects: Project[] = [
  {
    slug: "bims",
    name: "실시간 차량 관제 대시보드",
    techStack: [
      "Next.js",
      "TypeScript",
      "Zustand",
      "React Query",
      "Mapbox GL",
      "deck.gl",
    ],
    period: "2025.10 ~ 2026.10",
    teamSize: "프론트엔드 1인 (백엔드 개발자 일부 화면 협업)",
    intro:
      "실시간으로 차량 위치와 돌발 상황(SOS·사고 등)을 보여주는 관제 대시보드입니다.\nNext.js와 Mapbox 기반 지도 위에 실시간 데이터를 반영하고, 기능 영역별로 코드를 분리해 유지보수하기 쉽게 만들었습니다.",
    screenshots: [
      { src: "", caption: "(스크린샷 — 추후 작성)" },
      { src: "", caption: "(스크린샷 — 추후 작성)" },
    ],
    highlights: [
      {
        title: "실시간 데이터 반영 (SSE)",
        problem:
          "차량 위치나 SOS·돌발 상황 같은 데이터는 수시로 바뀌는데, 일정 간격으로 서버에 요청하는 방식(폴링)은 변경이 없어도 매번 요청을 보내 서버에 불필요한 부담을 줍니다. 모든 차량의 위치가 매초 바뀌는 상황이라 전송량을 줄이기도 어려웠습니다.",
        solution:
          "서버가 변경이 생겼을 때만 데이터를 내려주는 방식(SSE, Server-Sent Events)으로 연결했습니다. 연결이 끊기면 1초→2초→4초…로 대기 시간을 늘려가며 재연결하고(최대 30초), 다시 연결되면 그 사이 놓친 내용을 서버 기준 전체 목록으로 다시 받아와 화면을 맞췄습니다. 인증은 쿠키 기반이라 연결 시 인증 정보가 함께 전달되도록(withCredentials) 설정했습니다.",
        result:
          "별도 요청 없이 서버가 보내주는 시점에 화면이 갱신되고, 연결이 끊겨도 재연결 후 자동으로 최신 상태와 일치합니다.",
      },
      {
        title: "지도 렌더링 최적화",
        problem:
          "지도를 드래그하거나 확대·축소할 때마다 지도의 위치·확대 값을 전역 상태(Zustand)에 매 프레임 반영하는 구조라, 조작 한 번에도 수십 번씩 리렌더링이 발생해 지도가 버벅였습니다.",
        solution:
          "지도를 조작하는 동안에는 지도 라이브러리 내부 상태만 바뀌게 두고(uncontrolled), 조작이 끝났을 때 딱 한 번만 전역 상태에 반영하도록 바꿨습니다. 초기 위치만 전역 상태에서 한 번 읽어오고, 이후로는 전역 상태를 구독하지 않습니다.",
        result:
          "드래그·줌 중 불필요한 리렌더링이 사라져 지도 조작이 끊김 없이 부드러워졌습니다.",
      },
      {
        title: "도메인 분리 아키텍처",
        problem:
          "기능이 늘어나면서 차량·정류장·노선·이벤트 같은 영역의 코드가 서로의 내부를 직접 참조하기 시작했고, 한 영역을 수정하면 영향이 어디까지 가는지 알기 어려워졌습니다.",
        solution:
          "기능 영역별로 폴더를 나누고, ESLint 규칙으로 '다른 영역의 코드를 직접 가져올 수 없고, 영역을 조합하는 코드는 전용 레이어에서만 작성한다'를 강제했습니다.",
        result:
          "한 영역을 수정해도 영향 범위가 그 영역 안으로 제한되고, 규칙을 어기면 빌드 전에 바로 알 수 있습니다.",
      },
    ],
    retrospective:
      "SSE 인증 방식과 재연결 시 중복 처리를 더 꼼꼼히 검증하지 못한 점이 아쉽습니다.",
  },
  {
    slug: "foodist",
    name: "식자재 주문 플랫폼 (e-foodist)",
    techStack: ["React Native", "TypeScript", "Recoil", "React Query"],
    period: "2022.02 ~ 2025.05",
    teamSize: "여러 명이 함께한 팀의 프론트엔드 개발자로 참여",
    intro:
      "본사·식재업체·푸드서비스·브랜드 매장·마트 등 여러 유형의 사업장이 식자재를 주문·관리하는 B2B 모바일 앱입니다.\n발주, 재고, 매출 현황, 클레임, 여신 승인 등 사업장 운영에 필요한 기능을 제공합니다.",
    screenshots: [
      { src: "", caption: "(스크린샷 — 추후 작성)" },
      { src: "", caption: "(스크린샷 — 추후 작성)" },
    ],
    highlights: [
      {
        title: "여러 사용자 유형을 위한 발주 앱 구조",
        problem:
          "하나의 앱에서 본사·식재업체·푸드서비스·브랜드 매장·마트처럼 서로 다른 사업장 유형과, 각 유형의 내부 직원·외부 점주까지 모두 지원해야 했습니다.",
        solution:
          "사용자 유형을 코드값으로 구분하고, 화면과 메뉴 접근 권한을 유형별로 분기하는 구조로 만들었습니다. 발주·재고·매출·클레임·여신 승인 같은 기능을 유형에 맞게 노출했습니다.",
        result:
          "사업장 유형이 달라도 하나의 앱 코드베이스로 각자에게 필요한 화면만 보여줄 수 있었습니다.",
      },
      {
        title: "전역 상태 리렌더링 범위 축소",
        problem:
          "사용자 정보나 선택된 업장 정보처럼 자주 쓰는 값들을 하나의 큰 전역 상태(Recoil)에 모아뒀는데, 이 상태를 수십~백여 개 화면에서 동시에 구독하고 있어서 값 하나만 바뀌어도 관련 없는 화면까지 리렌더링됐습니다.",
        solution:
          "값을 변경할 필요 없이 읽기만 하는 곳은 상태 변경 함수까지 구독하는 방식(useRecoilState) 대신 값만 구독하는 방식(useRecoilValue)으로 바꿔 불필요한 구독을 줄였습니다.",
        result: "관련 없는 화면까지 다시 그려지는 리렌더링을 줄였습니다.",
      },
    ],
    retrospective:
      "전역 상태를 구독하는 화면이 워낙 많아, 리렌더링 범위를 더 근본적으로 줄이려면 상태를 더 잘게 쪼개는 리팩토링이 필요했는데 끝까지 진행하지 못한 점이 아쉽습니다.",
  },
  {
    slug: "tellink",
    name: "선박 위성통신 모니터링 콘솔",
    techStack: [
      "React",
      "TypeScript",
      "Recoil",
      "React Query",
      "Mapbox GL",
      "h3-js",
    ],
    period: "2023.02 ~ 2025.04",
    teamSize: "여러 명이 함께한 팀의 프론트엔드 개발자로 참여",
    intro:
      "선박에 설치된 위성 통신 장비(Starlink·Intelsat·Inmarsat)의 연결 상태를 관제하는 운영자용 콘솔입니다.\n실시간 선박 위치 지도 위에 핑 손실률·지연시간·장애물 비율 같은 통신 품질 지표를 함께 보여줍니다.",
    screenshots: [{ src: "", caption: "(스크린샷 — 추후 작성)" }],
    highlights: [
      {
        title: "지도 모드 전환 시 사라지는 커버리지 레이어 수정",
        problem:
          "지도 확대 단계에 따라 저궤도 위성(Starlink) 커버리지를 육각형 영역(H3)으로 표시했는데, 특정 축소 단계에서 지도 모드를 전환하면 이 레이어가 사라지는 문제가 있었습니다.",
        solution:
          "줌 레벨별로 H3 해상도를 다르게 적용하는 로직과 지도 모드 전환 시 레이어가 다시 그려지는 과정을 점검해, 레이어가 사라지는 조건을 찾아 수정했습니다.",
        result:
          "지도 모드를 바꿔도 Starlink 커버리지 표시가 끊기지 않고 유지됩니다.",
      },
    ],
    retrospective:
      "여러 명이 함께 수정하는 큰 지도 컴포넌트라 변경 영향 범위를 파악하기 어려웠던 점이 아쉽습니다.",
  },
];
