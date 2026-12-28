"use client";

import { useEffect, useId, useState } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus, ModeSwitch, type Mode } from "./kit";

const NODE_W = 52;
const NODE_H = 28;
/** 그림판 바탕색 */
const BOARD = "var(--board)";
/** 강조하지 않은 상자 테두리와 화살표의 진하기 */
const IDLE_LINE = 0.28;
const IDLE_ARROW = 0.42;

type Domain = "노선" | "차량" | "이벤트" | "자산" | "정류장";
const DOMAINS: Domain[] = ["노선", "차량", "이벤트", "자산", "정류장"];

type Spot = { x: number; y: number };

/** 개선 전: 도메인이 서로 얽혀 있는 배치 (왼쪽 위 좌표) */
const TANGLED: Record<Domain, Spot> = {
  노선: { x: 134, y: 16 },
  차량: { x: 34, y: 70 },
  이벤트: { x: 234, y: 70 },
  자산: { x: 66, y: 146 },
  정류장: { x: 202, y: 146 },
};

/** 개선 후: 조합 층 아래에 도메인이 나란히 놓인 배치 */
const LAYERED: Record<Domain, Spot> = {
  노선: { x: 16, y: 84 },
  차량: { x: 75, y: 84 },
  이벤트: { x: 134, y: 84 },
  자산: { x: 193, y: 84 },
  정류장: { x: 252, y: 84 },
};

/** 개선 전 개념도의 참조 관계. both는 서로 참조하는 순환 관계 */
const TANGLED_EDGES: { from: Domain; to: Domain; both?: boolean }[] = [
  { from: "차량", to: "노선", both: true },
  { from: "차량", to: "이벤트", both: true },
  { from: "차량", to: "정류장", both: true },
  { from: "이벤트", to: "노선" },
  { from: "정류장", to: "노선" },
  { from: "자산", to: "이벤트" },
  { from: "자산", to: "정류장" },
  { from: "자산", to: "차량" },
];

/** 차량 마커를 눌렀을 때 함께 바뀌는 도메인 */
const OPENED: Domain = "노선";
const CLOSED: Domain[] = ["정류장", "이벤트"];

const center = (spot: Spot) => ({ x: spot.x + NODE_W / 2, y: spot.y + NODE_H / 2 });

/** 두 상자의 가운데를 잇되, 상자 테두리에서 끊어지도록 양 끝을 줄인다 */
function link(from: Spot, to: Spot) {
  const a = center(from);
  const b = center(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const scale = Math.min(
    dx === 0 ? Infinity : (NODE_W / 2 + 3) / Math.abs(dx),
    dy === 0 ? Infinity : (NODE_H / 2 + 3) / Math.abs(dy),
  );
  return {
    x1: a.x + dx * scale,
    y1: a.y + dy * scale,
    x2: b.x - dx * scale,
    y2: b.y - dy * scale,
  };
}

type Action = "select" | "violate" | null;

function DomainBox({
  name,
  spot,
  tone,
  badge,
  badgeAbove,
}: {
  name: Domain;
  spot: Spot;
  tone: "idle" | "source" | "target";
  badge?: string;
  /** 상태 글자를 상자 위에 둘지. 아래쪽으로 선이 지나가는 상자에 쓴다 */
  badgeAbove?: boolean;
}) {
  const stroke = tone === "source" ? "var(--accent)" : tone === "target" ? "var(--pa)" : "var(--fg)";
  const badgeX = spot.x + NODE_W / 2;
  const badgeY = badgeAbove ? spot.y - 6 : spot.y + NODE_H + 13;
  const badgeW = (badge?.length ?? 0) * 10.2 + 8;
  return (
    <g>
      <rect
        x={spot.x}
        y={spot.y}
        width={NODE_W}
        height={NODE_H}
        rx="7"
        fill="var(--surface)"
        stroke={stroke}
        strokeOpacity={tone === "idle" ? IDLE_LINE : 1}
        strokeWidth={tone === "idle" ? 1 : 1.6}
      />
      <text
        x={spot.x + NODE_W / 2}
        y={spot.y + NODE_H / 2 + 4.2}
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fill="var(--fg)"
      >
        {name}
      </text>
      {badge && (
        <g>
          <rect x={badgeX - badgeW / 2} y={badgeY - 9.5} width={badgeW} height="13" rx="4" fill={BOARD} />
          <text x={badgeX} y={badgeY} textAnchor="middle" fontSize="10" fontWeight="600" fill={stroke}>
            {badge}
          </text>
        </g>
      )}
    </g>
  );
}

/** 도메인끼리 직접 호출하던 구조와, 조합 층에서만 연결하는 구조 */
export default function DomainDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [action, setAction] = useState<Action>(null);
  /** 개선 후 흐름의 단계: 1은 선택 알림, 2는 조합 층이 다른 도메인을 바꿈 */
  const [step, setStep] = useState(0);
  const id = useId();

  useEffect(() => {
    if (action !== "select" || step !== 1) return;
    const timer = setTimeout(() => setStep(2), 800);
    return () => clearTimeout(timer);
  }, [action, step]);

  const changeMode = (next: Mode) => {
    setMode(next);
    setAction(null);
    setStep(0);
  };

  const pressVehicle = () => {
    setAction("select");
    setStep(mode === "before" ? 2 : 1);
  };

  const violate = () => {
    setAction("violate");
    setStep(0);
  };

  const spots = mode === "before" ? TANGLED : LAYERED;
  const selecting = action === "select";
  const done = selecting && step === 2;

  const toneOf = (name: Domain) => {
    if (selecting && name === "차량") return "source" as const;
    if (done && (name === OPENED || CLOSED.includes(name))) return "target" as const;
    if (action === "violate" && (name === "차량" || name === "노선")) return "source" as const;
    return "idle" as const;
  };
  const badgeOf = (name: Domain) => {
    if (selecting && name === "차량") return "선택됨";
    if (done && name === OPENED) return "열림";
    if (done && CLOSED.includes(name)) return "닫힘";
    return undefined;
  };

  const status = (() => {
    if (action === "violate")
      return "다른 도메인을 직접 참조하는 코드는 ESLint 에러로 막혀 커밋되지 않음";
    if (mode === "before") {
      return selecting
        ? "차량 도메인이 노선·정류장·이벤트의 함수를 직접 호출함. 한 도메인을 고치면 이를 호출하는 다른 도메인까지 살펴야 함"
        : "도메인끼리 서로 직접 참조하고, 일부는 서로를 참조하는 순환 관계임";
    }
    if (selecting && step === 1) return "차량 도메인은 선택된 사실만 조합 층에 알림";
    if (done) return "조합 층이 노선을 열고 정류장·이벤트 창을 닫음. 도메인은 서로를 알지 못함";
    return "도메인은 자기 자신과 공통만 참조하고, 도메인 사이의 연결은 조합 층에서만 함";
  })();

  return (
    <DemoFrame
      title="도메인 사이의 참조 방향"
      toolbar={<ModeSwitch mode={mode} onChange={changeMode} />}
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          {mode === "after" && (
            <DemoButton tone="warn" onClick={violate}>
              도메인끼리 직접 참조해 보기
            </DemoButton>
          )}
          <DemoButton tone="primary" onClick={pressVehicle}>
            차량 마커 누르기
          </DemoButton>
        </div>
      }
    >
      <DemoHint>
        차량 마커를 누르면 차량 상세와 노선이 열리고 정류장·이벤트 창이 닫힘. 이 연결을 누가
        맡는지를 개선 전후로 비교해 볼 수 있음
      </DemoHint>

      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-board">
        <svg viewBox="0 0 320 196" className="block w-full" role="img" aria-label="도메인 참조 관계도">
          <defs>
            {[
              ["muted", "var(--fg)"],
              ["warn", "var(--accent)"],
              ["main", "var(--pa)"],
            ].map(([name, color]) => (
              <marker
                key={name}
                id={`${id}-${name}`}
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M0 0 8 4 0 8z" fill={color} fillOpacity={name === "muted" ? 0.55 : 1} />
              </marker>
            ))}
          </defs>

          {mode === "before" ? (
            <g key="before" className="animate-panel-in">
              {TANGLED_EDGES.map((edge) => {
                const active = selecting && edge.from === "차량" && edge.to !== "자산";
                const color = active || edge.both ? "warn" : "muted";
                return (
                  <line
                    key={`${edge.from}-${edge.to}`}
                    {...link(TANGLED[edge.from], TANGLED[edge.to])}
                    stroke={color === "warn" ? "var(--accent)" : "var(--fg)"}
                    strokeOpacity={active ? 1 : edge.both ? 0.6 : IDLE_ARROW}
                    strokeWidth={active ? 2 : 1.1}
                    markerEnd={`url(#${id}-${color})`}
                    markerStart={edge.both ? `url(#${id}-${color})` : undefined}
                  />
                );
              })}
            </g>
          ) : (
            <g key="after" className="animate-panel-in">
              <rect
                x="16"
                y="12"
                width="288"
                height="30"
                rx="8"
                fill="var(--surface)"
                stroke={selecting ? "var(--pa)" : "var(--fg)"}
                strokeOpacity={selecting ? 1 : IDLE_LINE}
                strokeWidth={selecting ? 1.6 : 1}
              />
              <text x="160" y="31.2" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--fg)">
                조합 층 · 도메인 사이를 연결
              </text>
              <rect x="16" y="154" width="288" height="30" rx="8" fill="var(--surface)" stroke="var(--fg)" strokeOpacity={IDLE_LINE} />
              <text x="160" y="173.2" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--fg)">
                공통 · 어떤 도메인도 참조하지 않음
              </text>
              {DOMAINS.map((name) => {
                const x = LAYERED[name].x + NODE_W / 2;
                const active =
                  (selecting && name === "차량") || (done && (name === OPENED || CLOSED.includes(name)));
                return (
                  <g key={name}>
                    <line
                      x1={x}
                      y1="44"
                      x2={x}
                      y2="81"
                      stroke={active ? "var(--pa)" : "var(--fg)"}
                      strokeOpacity={active ? 1 : IDLE_ARROW}
                      strokeWidth={active ? 2 : 1.1}
                      markerEnd={`url(#${id}-${active ? "main" : "muted"})`}
                    />
                    <line
                      x1={x}
                      y1="115"
                      x2={x}
                      y2="151"
                      stroke="var(--fg)"
                      strokeOpacity={IDLE_ARROW}
                      strokeWidth="1.1"
                      markerEnd={`url(#${id}-muted)`}
                    />
                  </g>
                );
              })}
              {action === "violate" && (
                <g>
                  <path
                    d={`M ${LAYERED.차량.x + NODE_W / 2} ${LAYERED.차량.y + NODE_H + 2} Q ${
                      (LAYERED.차량.x + LAYERED.노선.x) / 2 + NODE_W / 2
                    } 142 ${LAYERED.노선.x + NODE_W / 2} ${LAYERED.노선.y + NODE_H + 3}`}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                    markerEnd={`url(#${id}-warn)`}
                  />
                  <rect x="136" y="126.5" width="130" height="17" rx="5" fill={BOARD} stroke="var(--accent)" strokeOpacity="0.5" />
                  <text x="201" y="138.6" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent)">
                    ESLint 에러 · 직접 참조 금지
                  </text>
                </g>
              )}
            </g>
          )}

          {DOMAINS.map((name) => (
            <DomainBox
              key={`${mode}-${name}`}
              name={name}
              spot={spots[name]}
              tone={toneOf(name)}
              badge={mode === "before" || action !== "violate" ? badgeOf(name) : undefined}
              badgeAbove={mode === "before" && (name === "노선" || name === "차량")}
            />
          ))}
        </svg>
      </div>
      <p className="mt-2 text-[10.5px] leading-relaxed text-fg/65">
        12개 도메인 가운데 5개만 골라 단순하게 그린 개념도이며, 선은 실제 참조 위치를 그대로 옮긴
        것이 아님
      </p>

      <div className="mt-3">
        <DemoStatus warn={mode === "before" || action === "violate"}>{status}</DemoStatus>
      </div>
    </DemoFrame>
  );
}
