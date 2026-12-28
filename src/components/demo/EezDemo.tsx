"use client";

import { useId, useState } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus, Segmented } from "./kit";

type MapMode = "basic" | "satellite" | "eez";

const MODE_OPTIONS = [
  { value: "basic", label: "기본" },
  { value: "satellite", label: "위성" },
  { value: "eez", label: "경제수역" },
] as const;

const SEA: Record<MapMode, string> = {
  basic: "var(--map-water)",
  satellite: "var(--sat-water)",
  eez: "var(--map-water)",
};
const LAND: Record<MapMode, string> = {
  basic: "var(--surface)",
  satellite: "var(--sat-land)",
  eez: "var(--surface)",
};

/** 지구본 보기에서는 같은 지도를 줄여 원 안에 담는다 */
const GLOBE_SCALE = 0.62;
const GLOBE_TRANSFORM = `translate(160 75) scale(${GLOBE_SCALE}) translate(-160 -75)`;
const onGlobe = (value: number, center: number) => center + (value - center) * GLOBE_SCALE;

/** 육지 두 곳. 지구본 보기에서 줄였을 때도 원을 채우도록 지도 밖까지 이어 그린다 */
const LANDS = [
  "M-140 -90 H152 C 148 -58, 134 -28, 128 0 C 122 22, 100 30, 96 52 S 70 80, 52 96 S 20 120, 0 126 C -40 132, -90 150, -140 160z",
  "M196 150 C 204 128, 226 122, 232 100 S 262 76, 280 62 S 306 40, 320 36 C 344 30, 372 8, 384 -20 H460 V240 H170 C 178 212, 190 180, 196 150z",
];

/** 예시 선박 위치 */
const SHIPS: [number, number][] = [
  [132, 44],
  [176, 22],
  [118, 84],
  [214, 60],
  [190, 104],
];

/** 선박 위치와 국가별 배타적 경제수역 경계를 함께 보는 지도 모드 */
export default function EezDemo() {
  const [mode, setMode] = useState<MapMode>("basic");
  /** 3D 지구본 보기를 켰는지 */
  const [globe, setGlobe] = useState(true);
  /** 경제수역 모드로 바꾸면서 지구본 보기를 되돌렸는지 */
  const [reverted, setReverted] = useState(false);
  const id = useId();

  const changeMode = (next: MapMode) => {
    setMode(next);
    // 경제수역 모드로 바꾸면 지구본 보기를 평면 지도로 되돌린다
    setReverted(next === "eez" && globe);
    if (next === "eez") setGlobe(false);
  };

  const eez = mode === "eez";

  return (
    <DemoFrame
      title="배타적 경제수역 경계를 보는 지도 모드"
      toolbar={<Segmented label="지도 모드" options={MODE_OPTIONS} value={mode} onChange={changeMode} />}
      footer={
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-fg/72">
            보기 방식{" "}
            <span className="font-semibold text-fg/88">{globe ? "3D 지구본" : "평면 지도"}</span>
            {reverted && (
              <span className="animate-feed-in ml-2 inline-block font-semibold text-accent-2-ink">
                모드를 바꾸면서 되돌림
              </span>
            )}
          </p>
          {!eez && (
            <DemoButton onClick={() => setGlobe(!globe)}>
              {globe ? "평면 지도로 보기" : "3D 지구본으로 보기"}
            </DemoButton>
          )}
        </div>
      }
    >
      <DemoHint>
        위에서 지도 모드를 경제수역으로 바꾸면 선박 위치 위에 경계선이 함께 표시됨. 지형과
        경계선의 모양은 예시임
      </DemoHint>

      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-board">
        <svg viewBox="0 0 320 150" className="block w-full" role="img" aria-label="지도">
          <defs>
            <clipPath id={`${id}-view`}>
              {globe ? <circle cx="160" cy="75" r="66" /> : <rect width="320" height="150" />}
            </clipPath>
            <radialGradient id={`${id}-shade`} cx="36%" cy="30%" r="78%">
              <stop offset="0" stopColor="var(--surface)" stopOpacity="0.35" />
              <stop offset="0.55" stopColor="var(--surface)" stopOpacity="0" />
              <stop offset="1" stopColor="var(--fg)" stopOpacity="0.16" />
            </radialGradient>
          </defs>
          <g key={`${mode}-${globe}`} className="animate-panel-in" clipPath={`url(#${id}-view)`}>
            <rect width="320" height="150" fill={SEA[mode]} />
            <g transform={globe ? GLOBE_TRANSFORM : undefined}>
              {LANDS.map((d) => (
                <path
                  key={d}
                  d={d}
                  fill={LAND[mode]}
                  stroke="var(--fg)"
                  strokeOpacity="0.24"
                  strokeWidth="0.8"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
            <g stroke="var(--fg)" strokeOpacity="0.1" strokeWidth="0.6" fill="none">
              {globe
                ? [22, 44].map((rx) => <ellipse key={rx} cx="160" cy="75" rx={rx} ry="66" />)
                : [64, 128, 192, 256].map((x) => <line key={x} x1={x} x2={x} y1="0" y2="150" />)}
              {(globe ? [42, 75, 108] : [50, 100]).map((y) => (
                <line key={y} x1="0" x2="320" y1={y} y2={y} />
              ))}
            </g>
            {eez && (
              <g
                fill="none"
                stroke="var(--accent-2-ink)"
                strokeWidth="1.3"
                strokeDasharray="5 3.5"
                strokeLinecap="round"
              >
                <path d="M236 0 C 220 18, 190 52, 164 76 S 112 128, 84 150" />
                <path d="M204 31 C 240 34, 284 22, 320 14" />
              </g>
            )}
            {SHIPS.map(([x, y]) => {
              const cx = globe ? onGlobe(x, 160) : x;
              const cy = globe ? onGlobe(y, 75) : y;
              return (
                <g key={`${x}-${y}`}>
                  <circle cx={cx} cy={cy} r="3" fill="var(--pa)" />
                  <circle cx={cx} cy={cy} r="6.5" fill="none" stroke="var(--pa)" strokeOpacity="0.4" />
                </g>
              );
            })}
            {globe && <circle cx="160" cy="75" r="66" fill={`url(#${id}-shade)`} />}
          </g>
          {globe && <circle cx="160" cy="75" r="66" fill="none" stroke="var(--fg)" strokeOpacity="0.24" />}
        </svg>
        <p
          key={eez ? "eez" : "none"}
          className={`animate-feed-in flex items-center gap-2 border-t border-line px-3 py-2 text-[10.5px] ${
            eez ? "font-semibold text-accent-2-ink" : "text-fg/68"
          }`}
        >
          {eez && (
            <span
              aria-hidden="true"
              className="w-5 shrink-0 border-t-[1.5px] border-dashed border-accent-2-ink"
            />
          )}
          {eez ? "국가별 배타적 경제수역 경계" : "이 지도 모드에는 해상 경계가 없음"}
        </p>
      </div>

      <div className="mt-3">
        <DemoStatus>
          {eez
            ? "경계가 그려진 지도 스타일을 새 지도 모드로 추가함. 이 모드로 바꾸면 3D 지구본 보기를 평면 지도로 되돌리고 모드 안내를 띄움"
            : "기존 지도 모드에는 해상 경계가 표시되지 않음. 경제수역 모드로 바꿔 보기"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}
