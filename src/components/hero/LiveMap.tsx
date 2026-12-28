"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Box, Bus, Ship } from "@/components/ui/icons";

/**
 * 첫 화면 배경의 관제 지도.
 * - 차량·배송 차량·선박은 SVG 애니메이션(SMIL)으로 경로를 따라 움직인다
 * - 정해진 순서의 샘플 이벤트가 2.8초마다 하나씩 발생해 지도 위 말풍선과 아래 이벤트 띠에 표시된다
 * - 화면 밖이거나 탭이 숨겨지면 애니메이션과 타이머를 멈춘다
 * 시각·난수를 쓰지 않고 순서가 고정돼 있어 서버 렌더링 결과와 항상 같다.
 */

/** 지도 색은 globals.css의 토큰을 쓴다. 차량·배송·선박 색은 범례인 프로젝트 색과 같다 */
const FLEET = "var(--fleet)";
const FRESH = "var(--fresh)";
const SEA = "var(--sea)";
/** 정류장·마커·말풍선처럼 지도 위에 올라오는 것의 바탕과 테두리 */
const SURFACE = "var(--surface)";

const TONE = {
  alert: "var(--accent)",
  warn: "var(--accent-2)",
  info: FLEET,
  ok: FRESH,
} as const;

type Tone = keyof typeof TONE;
type Kind = "bus" | "truck" | "ship";

const ROUTES = [
  {
    id: "a",
    color: FLEET,
    d: "M600 810 L600 660 Q600 630 630 630 L870 630 Q900 630 900 600 L900 390 Q900 360 930 360 L1170 360",
    stops: [
      [600, 810],
      [600, 740],
      [720, 630],
      [900, 510],
      [1020, 360],
      [1170, 360],
    ],
  },
  {
    id: "b",
    color: "var(--route-2)",
    d: "M700 90 L700 240 Q700 270 730 270 L1070 270 Q1100 270 1100 300 L1100 510 Q1100 540 1130 540 L1190 540",
    stops: [
      [700, 90],
      [700, 160],
      [850, 270],
      [1000, 270],
      [1100, 400],
      [1190, 540],
    ],
  },
  {
    id: "c",
    color: "var(--route-3)",
    d: "M300 450 L770 450 Q800 450 800 480 L800 690 Q800 720 830 720 L1090 720",
    stops: [
      [300, 450],
      [450, 450],
      [620, 450],
      [800, 580],
      [950, 720],
      [1090, 720],
    ],
  },
] as const;

const DELIVERIES = [
  "M400 180 L400 330 Q400 360 430 360 L670 360 Q700 360 700 390 L700 540",
  "M400 180 L970 180 Q1000 180 1000 210 L1000 450",
] as const;

const LANES = [
  "M1600 150 C1500 210 1430 300 1410 420 C1390 560 1320 720 1200 900",
  "M1600 640 C1530 620 1450 590 1360 560 C1320 548 1290 540 1268 532",
] as const;

const SEA_PATH =
  "M1320 0 C1260 60 1220 120 1230 180 C1245 240 1310 270 1300 330 C1290 390 1215 410 1210 470 C1205 530 1270 550 1260 600 C1250 660 1160 670 1130 720 C1095 780 1040 840 1010 900 L1600 900 L1600 0 Z";
const COAST_PATH =
  "M1320 0 C1260 60 1220 120 1230 180 C1245 240 1310 270 1300 330 C1290 390 1215 410 1210 470 C1205 530 1270 550 1260 600 C1250 660 1160 670 1130 720 C1095 780 1040 840 1010 900";

type Marker = {
  id: string;
  kind: Kind;
  path: string;
  color: string;
  /** 왕복(차량) 또는 편도(선박) 한 번에 걸리는 시간(초) */
  dur: number;
  /** 시작 위치를 어긋나게 하는 음수 시작 시각(초) */
  begin: number;
};

const MARKERS: Marker[] = [
  { id: "a1", kind: "bus", path: ROUTES[0].d, color: ROUTES[0].color, dur: 64, begin: -22 },
  { id: "a2", kind: "bus", path: ROUTES[0].d, color: ROUTES[0].color, dur: 64, begin: -47 },
  { id: "b1", kind: "bus", path: ROUTES[1].d, color: ROUTES[1].color, dur: 58, begin: -18 },
  { id: "b2", kind: "bus", path: ROUTES[1].d, color: ROUTES[1].color, dur: 58, begin: -44 },
  { id: "c1", kind: "bus", path: ROUTES[2].d, color: ROUTES[2].color, dur: 70, begin: -27 },
  { id: "c2", kind: "bus", path: ROUTES[2].d, color: ROUTES[2].color, dur: 70, begin: -58 },
  { id: "t1", kind: "truck", path: DELIVERIES[0], color: FRESH, dur: 46, begin: -16 },
  { id: "t2", kind: "truck", path: DELIVERIES[1], color: FRESH, dur: 52, begin: -21 },
  { id: "s1", kind: "ship", path: LANES[0], color: SEA, dur: 84, begin: -20 },
  { id: "s2", kind: "ship", path: LANES[0], color: SEA, dur: 84, begin: -58 },
  { id: "s3", kind: "ship", path: LANES[1], color: SEA, dur: 60, begin: -26 },
];

type MapEvent = {
  marker: string;
  kind: Kind;
  tone: Tone;
  title: string;
  meta: string;
};

/** 샘플 이벤트. 같은 마커가 연달아 나오지 않게 배치함 */
const EVENTS: MapEvent[] = [
  { marker: "a1", kind: "bus", tone: "alert", title: "긴급 호출 접수", meta: "노선 A · 차량 1203" },
  { marker: "s1", kind: "ship", tone: "info", title: "위치 수신", meta: "SEA ORION · 11.2 kn" },
  { marker: "t2", kind: "truck", tone: "ok", title: "발주 접수", meta: "강남점 · 12개 품목" },
  { marker: "c1", kind: "bus", tone: "warn", title: "노선 이탈 감지", meta: "노선 C · 차량 3107" },
  { marker: "s3", kind: "ship", tone: "ok", title: "통신 재연결", meta: "BLUE HORIZON · 지연 38ms" },
  { marker: "t1", kind: "truck", tone: "info", title: "납품 출발", meta: "물류 창고 → 역삼점" },
  { marker: "b1", kind: "bus", tone: "warn", title: "지연 운행 안내", meta: "노선 B · 평균 +6분" },
  { marker: "s2", kind: "ship", tone: "info", title: "항적 포인트 수신", meta: "ARIEL · 34.82°N 130.14°E" },
  { marker: "a2", kind: "bus", tone: "ok", title: "이벤트 처리 완료", meta: "노선 A · 도로 공사 우회" },
  { marker: "t2", kind: "truck", tone: "ok", title: "납품 완료", meta: "서초점 · 주문 8건" },
];

const EVENT_COUNT = EVENTS.length;
const wrap = (value: number) => ((value % EVENT_COUNT) + EVENT_COUNT) % EVENT_COUNT;

/** 해당 마커에 가장 최근에 발생한 이벤트 (말풍선이 사라지는 동안에도 문구를 유지하기 위함) */
function lastEventFor(markerId: string, tick: number): MapEvent | null {
  for (let back = 0; back < EVENT_COUNT; back += 1) {
    const event = EVENTS[wrap(tick - back)];
    if (event.marker === markerId) return event;
  }
  return null;
}

/** SVG 말풍선 너비 어림: 한글은 넓게, 영문·숫자는 좁게 */
function labelWidth(text: string): number {
  let width = 34;
  for (const ch of text) {
    if (ch === " ") width += 3.4;
    else if (ch.charCodeAt(0) > 0x2e80) width += 11.8;
    else width += 7.2;
  }
  return Math.round(width);
}

const HEX_RADIUS = 24;
const HEX_CELLS: ReadonlyArray<readonly [number, number, number]> = [
  [1330, 112, 0.1],
  [1371.6, 112, 0.24],
  [1413.1, 112, 0.14],
  [1350.8, 148, 0.32],
  [1392.4, 148, 0.18],
  [1330, 184, 0.16],
  [1371.6, 184, 0.28],
  [1413.1, 184, 0.09],
  [1350.8, 220, 0.2],
  [1392.4, 220, 0.12],
];

function hexPoints(cx: number, cy: number): string {
  const dx = HEX_RADIUS * 0.866;
  const dy = HEX_RADIUS * 0.5;
  return [
    [cx, cy - HEX_RADIUS],
    [cx + dx, cy - dy],
    [cx + dx, cy + dy],
    [cx, cy + HEX_RADIUS],
    [cx - dx, cy + dy],
    [cx - dx, cy - dy],
  ]
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
}

const CLUSTERS: ReadonlyArray<readonly [number, number, number]> = [
  [1475, 262, 29],
  [1402, 463, 47],
  [1353, 621, 44],
];

/** 구역 [x, y, 너비, 높이, 종류]: 공원은 초록, 건물은 옅은 회색 */
const BLOCKS: ReadonlyArray<readonly [number, number, number, number, "park" | "building"]> = [
  [120, 560, 150, 70, "park"],
  [930, 110, 120, 60, "park"],
  [830, 420, 50, 60, "building"],
  [430, 480, 140, 50, "building"],
  [1020, 600, 60, 90, "building"],
  [220, 130, 150, 110, "building"],
  [640, 700, 130, 80, "park"],
  [1120, 400, 60, 80, "building"],
];

function Motion({ marker, rotate }: { marker: Marker; rotate?: boolean }) {
  const ship = marker.kind === "ship";
  return (
    <>
      <animateMotion
        path={marker.path}
        dur={`${marker.dur}s`}
        begin={`${marker.begin}s`}
        repeatCount="indefinite"
        calcMode="linear"
        keyPoints={ship ? "0;1" : "0;1;0"}
        keyTimes={ship ? "0;1" : "0;0.5;1"}
        rotate={rotate ? "auto" : undefined}
      />
      {ship && (
        <animate
          attributeName="opacity"
          values="0;1;1;0"
          keyTimes="0;0.06;0.93;1"
          dur={`${marker.dur}s`}
          begin={`${marker.begin}s`}
          repeatCount="indefinite"
        />
      )}
    </>
  );
}

function MarkerShape({ marker }: { marker: Marker }) {
  if (marker.kind === "ship") {
    return (
      <>
        <circle r="15" fill={marker.color} opacity="0.14" />
        <path
          d="M-9 -6 L11 0 L-9 6 L-4.5 0 Z"
          fill={marker.color}
          stroke={SURFACE}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </>
    );
  }
  if (marker.kind === "truck") {
    return (
      <>
        <circle r="13" fill={marker.color} opacity="0.16" />
        <rect
          x="-6.5"
          y="-6.5"
          width="13"
          height="13"
          rx="3.5"
          fill={marker.color}
          stroke={SURFACE}
          strokeWidth="1.5"
        />
        <circle r="2" fill={SURFACE} />
      </>
    );
  }
  return (
    <>
      <circle r="14" fill={marker.color} opacity="0.18" />
      <rect
        x="-8.5"
        y="-6"
        width="17"
        height="12"
        rx="4"
        fill={marker.color}
        stroke={SURFACE}
        strokeWidth="1.6"
      />
    </>
  );
}

function KindIcon({ kind }: { kind: Kind }) {
  if (kind === "ship") return <Ship className="size-4" />;
  if (kind === "truck") return <Box className="size-4" />;
  return <Bus className="size-4" />;
}

const AGE = ["방금", "3초 전", "6초 전"] as const;

export default function LiveHero({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [tick, setTick] = useState(2);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    if (!root || !svg) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      svg.pauseAnimations();
      return;
    }

    let timer = 0;
    let inView = true;
    const sync = () => {
      const run = inView && !document.hidden;
      if (run && !timer) {
        svg.unpauseAnimations();
        timer = window.setInterval(() => setTick((value) => value + 1), 2800);
      } else if (!run && timer) {
        svg.pauseAnimations();
        window.clearInterval(timer);
        timer = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { threshold: 0.05 },
    );
    io.observe(root);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.clearInterval(timer);
    };
  }, []);

  const current = EVENTS[wrap(tick)];

  return (
    <section
      ref={rootRef}
      id="top"
      className="relative isolate flex min-h-svh flex-col overflow-hidden"
    >
      {/* 배경 지도 */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 aspect-[16/9] h-full -translate-x-[68%] lg:inset-0 lg:aspect-auto lg:w-full lg:translate-x-0">
          <svg
            ref={svgRef}
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            className="size-full"
            focusable="false"
          >
            <defs>
              <radialGradient id="lm-glow" cx="72%" cy="42%" r="70%">
                <stop offset="0%" stopColor="var(--map-land)" />
                <stop offset="55%" stopColor="var(--map-land-2)" />
                <stop offset="100%" stopColor="var(--page)" />
              </radialGradient>
              <linearGradient id="lm-sea" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--map-water)" />
                <stop offset="100%" stopColor="var(--map-water-2)" />
              </linearGradient>
              <pattern id="lm-grid" width="100" height="90" patternUnits="userSpaceOnUse">
                <path d="M100 0H0V90" fill="none" stroke="var(--fg)" strokeOpacity="0.06" strokeWidth="1" />
                <path d="M50 0V90M0 45H100" fill="none" stroke="var(--fg)" strokeOpacity="0.03" strokeWidth="1" />
              </pattern>
            </defs>

            <rect width="1600" height="900" fill="url(#lm-glow)" />
            <rect width="1600" height="900" fill="url(#lm-grid)" />

            {/* 구역 */}
            {BLOCKS.map(([x, y, w, h, kind]) => (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width={w}
                height={h}
                rx="10"
                fill={kind === "park" ? FRESH : "var(--fg)"}
                fillOpacity={kind === "park" ? 0.12 : 0.045}
              />
            ))}

            {/* 큰 길 */}
            <g fill="none" stroke={SURFACE} strokeWidth="7" strokeLinecap="round">
              <path d="M0 540 H1195" />
              <path d="M0 270 H1220" />
              <path d="M500 0 V900" />
              <path d="M1000 0 V880" />
              <path d="M0 720 H1120" />
              <path d="M200 0 V900" />
            </g>

            {/* 바다 */}
            <path d={SEA_PATH} fill="url(#lm-sea)" />
            <path d={COAST_PATH} fill="none" stroke={SEA} strokeOpacity="0.12" strokeWidth="14" />
            <path d={COAST_PATH} fill="none" stroke={SEA} strokeOpacity="0.5" strokeWidth="1.5" />
            <g fill="none" stroke={SEA} strokeOpacity="0.16" strokeWidth="1.5">
              <path d="M1350 60 C1300 150 1380 250 1350 340 C1320 430 1280 470 1300 560 C1320 650 1220 720 1180 800" />
              <path d="M1500 0 C1440 120 1520 260 1480 380 C1440 500 1470 620 1400 720 C1360 780 1330 840 1300 900" />
            </g>

            {/* 육각 격자 밀도 */}
            <g>
              {HEX_CELLS.map(([cx, cy, alpha]) => (
                <polygon
                  key={`${cx}-${cy}`}
                  points={hexPoints(cx, cy)}
                  fill={SEA}
                  fillOpacity={alpha}
                  stroke={SEA}
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
              ))}
            </g>

            {/* 항구 */}
            <path d="M1226 532 H1270" stroke="var(--fg)" strokeOpacity="0.3" strokeWidth="5" strokeLinecap="round" />
            <circle cx="1270" cy="532" r="5" fill={SURFACE} stroke={SEA} strokeWidth="1.6" />

            {/* 항로 */}
            <g fill="none" stroke={SEA} strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="3 10" strokeLinecap="round">
              {LANES.map((d) => (
                <path key={d} d={d} className="map-dash" />
              ))}
            </g>

            {/* 배송 경로 */}
            <g fill="none" stroke={FRESH} strokeOpacity="0.5" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round">
              {DELIVERIES.map((d) => (
                <path key={d} d={d} className="map-dash" />
              ))}
            </g>

            {/* 노선과 정류장 */}
            {ROUTES.map((route) => (
              <g key={route.id}>
                <path d={route.d} fill="none" stroke={route.color} strokeOpacity="0.13" strokeWidth="13" strokeLinecap="round" />
                <path d={route.d} fill="none" stroke={route.color} strokeOpacity="0.9" strokeWidth="3.2" strokeLinecap="round" />
                {route.stops.map(([x, y]) => (
                  <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill={SURFACE} stroke={route.color} strokeWidth="2.2" />
                ))}
              </g>
            ))}

            {/* 물류 창고와 납품처 */}
            <g transform="translate(400 180)">
              <circle r="26" fill={FRESH} fillOpacity="0.2" className="map-breathe" />
              <rect x="-12" y="-12" width="24" height="24" rx="6" fill={SURFACE} stroke={FRESH} strokeWidth="2" />
              <path d="M-5 3 V-2 L0 -6 L5 -2 V3 Z" fill={FRESH} />
            </g>
            {[
              [700, 540],
              [1000, 450],
            ].map(([x, y]) => (
              <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
                <circle r="9" fill={SURFACE} stroke={FRESH} strokeWidth="2" />
                <circle r="3" fill={FRESH} />
              </g>
            ))}

            {/* 항적 군집 */}
            {CLUSTERS.map(([x, y, count]) => (
              <g key={count} transform={`translate(${x} ${y})`}>
                <circle r="27" fill={SEA} fillOpacity="0.22" className="map-breathe" />
                <circle r="17" fill={SURFACE} stroke={SEA} strokeWidth="1.6" />
                <text
                  textAnchor="middle"
                  y="4.5"
                  fontSize="12.5"
                  fontWeight="700"
                  fill={SEA}
                  style={{ fontFamily: "var(--mono)" }}
                >
                  {count}
                </text>
              </g>
            ))}

            {/* 움직이는 차량·선박 */}
            {MARKERS.map((marker) => (
              <g key={marker.id}>
                <MarkerShape marker={marker} />
                <Motion marker={marker} rotate={marker.kind === "ship"} />
              </g>
            ))}

            {/* 이벤트 표시: 같은 경로를 회전 없이 따라가는 말풍선 */}
            {MARKERS.map((marker) => {
              const event = lastEventFor(marker.id, tick);
              if (!event) return null;
              const active = current.marker === marker.id;
              const color = TONE[event.tone];
              const width = labelWidth(event.title);
              const left = marker.kind === "ship";
              return (
                <g key={marker.id} data-active={active}>
                  <circle className="map-ping" r="13" fill="none" stroke={color} strokeWidth="2.5" />
                  <g transform={`translate(${left ? -(width + 18) : 18} -42)`}>
                    <g className="map-label">
                      <rect
                        width={width}
                        height="27"
                        rx="13.5"
                        fill={SURFACE}
                        fillOpacity="0.97"
                        stroke={color}
                        strokeOpacity="0.85"
                        strokeWidth="1.3"
                      />
                      <circle cx="14" cy="13.5" r="3.6" fill={color} />
                      <text x="24" y="18" fontSize="12.5" fontWeight="600" fill="var(--fg)">
                        {event.title}
                      </text>
                    </g>
                  </g>
                  <Motion marker={marker} />
                </g>
              );
            })}
          </svg>
        </div>

        {/* 글이 읽히도록 덮는 막: 넓은 화면은 왼쪽, 좁은 화면은 위쪽 (globals.css의 .hero-veil) */}
        <div className="hero-veil absolute inset-0" />
        <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-page/80 to-transparent" />
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-start px-5 pb-28 pt-28 sm:px-8 sm:pt-32 lg:justify-center lg:pb-32">
        <div className="max-w-2xl lg:max-w-[44rem]">{children}</div>
      </div>

      {/* 실시간 이벤트 띠 */}
      <div
        aria-hidden="true"
        className="print-hidden absolute inset-x-0 bottom-0 border-t border-line bg-surface/75 backdrop-blur-md"
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-5 sm:px-8">
          <div className="flex shrink-0 items-center gap-2 text-xs font-medium text-fg/88">
            <span className="size-1.5 animate-pulse-dot rounded-full bg-accent" />
            실시간 이벤트
            <span className="rounded-md border border-line px-1.5 py-0.5 text-[10px] font-normal text-fg/72">
              데모
            </span>
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-x-5 md:grid-cols-2 lg:grid-cols-3">
            {AGE.map((age, slot) => {
              const seq = tick - slot;
              const event = EVENTS[wrap(seq)];
              const color = TONE[event.tone];
              return (
                <div
                  key={seq}
                  className={`min-w-0 animate-feed-in items-center gap-2.5 ${
                    slot === 0 ? "flex" : slot === 1 ? "hidden md:flex" : "hidden lg:flex"
                  }`}
                  style={{ animationDelay: `${slot * 70}ms` }}
                >
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-lg"
                    style={{ color, backgroundColor: `color-mix(in oklab, ${color} 14%, transparent)` }}
                  >
                    <KindIcon kind={event.kind} />
                  </span>
                  <p className="min-w-0 flex-1 truncate text-[13px]">
                    <span className={slot === 0 ? "font-semibold text-fg" : "font-medium text-fg/88"}>
                      {event.title}
                    </span>
                    <span className="ml-2 text-fg/68">{event.meta}</span>
                  </p>
                  <span className="shrink-0 text-[11px] text-fg/65 tabular-nums">{age}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
