"use client";

import { useState } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus, ModeSwitch, Segmented, type Mode } from "./kit";
import { Check, Close } from "@/components/ui/icons";

type MapStyle = "basic" | "satellite";

const STYLE_OPTIONS = [
  { value: "basic", label: "기본 지도" },
  { value: "satellite", label: "위성 지도" },
] as const;

const BACKGROUND: Record<MapStyle, string> = { basic: "#151d3a", satellite: "#152c25" };

/** 육각형 한 칸의 반지름 */
const R = 13;
const HEX_W = Math.sqrt(3) * R;

/** 항적이 지나간 육각형 구역 [열, 행, 통신 상태]. 이웃한 칸끼리 이어지도록 골랐다 */
const CELLS: [number, number, "good" | "weak" | "lost"][] = [
  [1, 4, "good"],
  [2, 4, "good"],
  [2, 3, "good"],
  [3, 3, "weak"],
  [4, 3, "weak"],
  [5, 2, "lost"],
  [6, 2, "lost"],
  [7, 2, "weak"],
  [7, 1, "good"],
  [8, 1, "good"],
  [9, 1, "good"],
  [10, 1, "good"],
];

const COLOR = { good: "var(--pa)", weak: "var(--accent-2)", lost: "var(--accent)" };
const STATUS_NAME = { good: "좋음", weak: "보통", lost: "나쁨" };

/** 육각형 한 칸의 가운데. 홀수 행은 반 칸 오른쪽으로 밀린다 */
function hexCenter(column: number, row: number) {
  return { x: 30 + column * HEX_W + (row % 2 ? HEX_W / 2 : 0), y: 18 + row * R * 1.5 };
}

/** 뾰족한 쪽이 위를 향하는 육각형의 꼭짓점 */
function hexPoints(column: number, row: number) {
  const { x, y } = hexCenter(column, row);
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI / 180) * (60 * index - 30);
    return `${(x + R * Math.cos(angle)).toFixed(1)},${(y + R * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
}

const CENTERS = CELLS.map(([column, row]) => hexCenter(column, row));
/** 항적 선: 지나온 칸의 가운데를 잇는다 */
const TRACK = CENTERS.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
/** 선박의 현재 위치 */
const SHIP = CENTERS[CENTERS.length - 1];

function LayerRow({ name, on }: { name: string; on: boolean }) {
  return (
    <li
      className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
        on ? "bg-white/[0.085] text-fg/91" : "bg-accent/12 text-accent"
      }`}
    >
      {name}
      {on ? <Check className="size-3.5 text-(--pa)" /> : <Close className="size-3.5" />}
    </li>
  );
}

/** 지도 모드를 바꾸면 레이어가 모두 지워질 때, 육각형 레이어를 다시 등록하는지 */
export default function HexLayersDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [style, setStyle] = useState<MapStyle>("basic");
  /** 육각형 레이어가 지도에 등록되어 있는지 */
  const [hexLayer, setHexLayer] = useState(true);
  const [switched, setSwitched] = useState(false);

  const changeStyle = (next: MapStyle) => {
    setStyle(next);
    setSwitched(true);
    // 지도 모드를 바꾸면 추가해 둔 레이어가 모두 지워지고, 레이어 등록 단계가 다시 실행된다.
    // 개선 전에는 그 단계에 육각형 레이어가 없어 다시 만들어지지 않는다
    setHexLayer(mode === "after");
  };

  const changeMode = (next: Mode) => {
    setMode(next);
    setStyle("basic");
    setHexLayer(true);
    setSwitched(false);
  };

  return (
    <DemoFrame
      title="지도 모드를 바꾼 뒤의 육각형 구역"
      toolbar={<ModeSwitch mode={mode} onChange={changeMode} />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented label="지도 모드" options={STYLE_OPTIONS} value={style} onChange={changeStyle} />
          {!hexLayer && (
            <DemoButton onClick={() => setHexLayer(true)}>선박 다시 선택</DemoButton>
          )}
        </div>
      }
    >
      <DemoHint>
        선박이 지나온 위치를 통신 상태별 색의 육각형 구역으로 보여 줌. 아래에서 지도 모드를 바꿔
        구역이 남아 있는지 볼 수 있음
      </DemoHint>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_9.5rem]">
        <div
          className="overflow-hidden rounded-xl border border-line transition-colors duration-500"
          style={{ backgroundColor: BACKGROUND[style] }}
        >
          <svg viewBox="0 0 320 130" className="block w-full" role="img" aria-label="항적 지도">
            {style === "satellite" && (
              <g opacity="0.5">
                <path d="M0 96 C 60 70, 110 120, 170 100 S 270 84, 320 104 V130 H0z" fill="#21473c" />
                <path d="M210 0 C 230 22, 280 18, 320 36 V0z" fill="#21473c" />
              </g>
            )}
            <g stroke="rgb(255 255 255 / 0.09)" strokeWidth="0.6">
              {[40, 80, 120, 160, 200, 240, 280].map((x) => (
                <line key={x} x1={x} x2={x} y1="0" y2="130" />
              ))}
              {[32, 64, 96].map((y) => (
                <line key={y} x1="0" x2="320" y1={y} y2={y} />
              ))}
            </g>
            {hexLayer && (
              <g key={`${style}-${mode}`} className="animate-panel-in">
                {CELLS.map(([column, row, status]) => (
                  <polygon
                    key={`${column}-${row}`}
                    points={hexPoints(column, row)}
                    fill={COLOR[status]}
                    fillOpacity="0.3"
                    stroke={COLOR[status]}
                    strokeWidth="1.1"
                  />
                ))}
              </g>
            )}
            <polyline
              points={TRACK}
              fill="none"
              stroke="var(--fg)"
              strokeOpacity="0.55"
              strokeWidth="1.2"
              strokeDasharray="3 2.5"
              strokeLinejoin="round"
            />
            <circle cx={SHIP.x} cy={SHIP.y} r="4" fill="var(--fg)" />
            <circle cx={SHIP.x} cy={SHIP.y} r="8" fill="none" stroke="var(--fg)" strokeOpacity="0.4" />
          </svg>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 border-t border-line px-3 py-2 text-[10.5px] text-fg/75">
            {(["good", "weak", "lost"] as const).map((status) => (
              <li key={status} className="flex items-center gap-1.5">
                <span className="size-2 rounded-sm" style={{ backgroundColor: COLOR[status] }} />
                {STATUS_NAME[status]}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-line bg-white/[0.055] p-2.5">
          <p className="px-0.5 text-[11px] font-semibold text-fg/85">지도에 등록된 레이어</p>
          <ul className="mt-2 space-y-1.5">
            <LayerRow name="선박 위치" on />
            <LayerRow name="항적 선" on />
            <LayerRow name="육각형 구역" on={hexLayer} />
          </ul>
        </div>
      </div>

      <div className="mt-3">
        <DemoStatus warn={!hexLayer}>
          {!hexLayer
            ? "지도 모드를 바꾸면 레이어가 모두 지워지는데, 육각형 레이어는 선박을 선택한 순간에만 만들고 있어 다시 만들어지지 않음"
            : mode === "before"
              ? switched
                ? "선박을 다시 선택해야 육각형 레이어가 만들어짐"
                : "육각형 레이어를 선박을 선택한 순간에만 만드는 구조임. 지도 모드를 바꿔 보기"
              : switched
                ? "지도 모드가 바뀔 때마다 실행되는 레이어 등록 단계에서 육각형 레이어도 함께 등록해, 구역이 그대로 유지됨"
                : "육각형 레이어 등록을 레이어 등록 단계로 옮기고, 선박을 선택했을 때는 데이터만 채움. 지도 모드를 바꿔 보기"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}
