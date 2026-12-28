"use client";

import { useEffect, useState } from "react";
import { DemoButton, DemoFrame, DemoHint, useSeen } from "./kit";

/** 한 번 확대하는 동안의 프레임 수 */
const FRAMES = 60;
const FROM = 2;
const TO = 6;
/** 계산 결과가 달라지는 줌 경계 */
const BOUNDS = [2.5, 3, 4, 5, 6];

/** 계산 결과가 같은 줌 구간을 하나의 값으로 묶는다 */
function getZoomBucket(zoom: number) {
  if (zoom < 2.5) return 2;
  if (zoom < 3) return 2.5;
  return Math.floor(zoom);
}

type Point = { x: number; y: number };
type Cluster = Point & { count: number };

/** 항적 지점 (매번 같은 모양이 나오도록 고정된 난수 사용) */
const POINTS: Point[] = (() => {
  let seed = 11;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: 46 }, (_, index) => {
    const t = index / 45;
    return {
      x: 14 + t * 292 + (random() - 0.5) * 9,
      y: 66 + Math.sin(t * Math.PI * 2.1) * 30 + (random() - 0.5) * 16,
    };
  });
})();

/** 줌 구간별로 지점을 묶는 격자 크기. 가장 확대한 구간은 묶지 않는다 */
const CELL: Record<number, number> = { 2: 84, 2.5: 58, 3: 40, 4: 26, 5: 15, 6: 0 };

function clusterPoints(bucket: number): Cluster[] {
  const cell = CELL[bucket];
  if (!cell) return POINTS.map((point) => ({ ...point, count: 1 }));
  const groups = new Map<string, Cluster>();
  for (const point of POINTS) {
    const key = `${Math.floor(point.x / cell)}:${Math.floor(point.y / cell)}`;
    const group = groups.get(key);
    if (group) {
      group.x += point.x;
      group.y += point.y;
      group.count += 1;
    } else {
      groups.set(key, { ...point, count: 1 });
    }
  }
  return [...groups.values()]
    .map((group) => ({ x: group.x / group.count, y: group.y / group.count, count: group.count }))
    .sort((a, b) => a.x - b.x);
}

const CLUSTERS: Record<number, Cluster[]> = Object.fromEntries(
  [2, 2.5, 3, 4, 5, 6].map((bucket) => [bucket, clusterPoints(bucket)]),
);

const percent = (zoom: number) => ((zoom - FROM) / (TO - FROM)) * 100;

/** 확대하는 동안 군집을 매 프레임 계산하는 경우와, 줌 구간이 바뀔 때만 계산하는 경우 */
export default function ZoomDemo() {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ref, seen] = useSeen<HTMLDivElement>();

  // 화면에 들어오면 한 번 자동으로 재생한다 (렌더링 중 상태 보정)
  if (seen && !started) {
    setStarted(true);
    setPlaying(true);
  }
  if (playing && frame >= FRAMES) setPlaying(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setFrame((value) => Math.min(value + 1, FRAMES)), 50);
    return () => clearInterval(timer);
  }, [playing]);

  const zoom = FROM + ((TO - FROM) * frame) / FRAMES;
  const bucket = getZoomBucket(zoom);
  const clusters = CLUSTERS[bucket];
  const bucketRuns = BOUNDS.filter((bound) => zoom >= bound).length;

  const replay = () => {
    setFrame(0);
    setPlaying(true);
  };

  return (
    <DemoFrame
      title="확대하는 동안의 군집 계산 횟수"
      toolbar={
        <DemoButton tone="primary" onClick={replay} disabled={playing}>
          {frame === 0 ? "확대 재생" : "다시 재생"}
        </DemoButton>
      }
    >
      <div ref={ref}>
        <DemoHint>
          줌 2에서 6까지 한 번 확대하는 60프레임을 천천히 재생함. 군집 모양은 줌 구간이 바뀔
          때만 달라지는데, 개선 전에는 프레임마다 다시 계산함
        </DemoHint>

        <div className="relative mt-3 overflow-hidden rounded-xl border border-line bg-[#0a1122]">
          <svg viewBox="0 0 320 132" className="block w-full" aria-hidden="true">
            <polyline
              points={clusters.map((cluster) => `${cluster.x},${cluster.y}`).join(" ")}
              fill="none"
              stroke="var(--pa)"
              strokeOpacity="0.4"
              strokeWidth="1.2"
            />
            {clusters.map((cluster) => {
              const radius = cluster.count === 1 ? 2.4 : 4 + Math.sqrt(cluster.count) * 1.9;
              return (
                <g key={`${bucket}-${cluster.x.toFixed(1)}-${cluster.y.toFixed(1)}`}>
                  <circle
                    cx={cluster.x}
                    cy={cluster.y}
                    r={radius}
                    fill="var(--pa)"
                    fillOpacity={cluster.count === 1 ? 0.95 : 0.3}
                    stroke="var(--pa)"
                    strokeWidth={cluster.count === 1 ? 0 : 1}
                  />
                  {cluster.count > 1 && (
                    <text
                      x={cluster.x}
                      y={cluster.y + 2.6}
                      textAnchor="middle"
                      fontSize="7.5"
                      fontWeight="700"
                      fill="var(--fg)"
                    >
                      {cluster.count}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <p className="absolute top-2 left-2.5 rounded bg-ink/80 px-1.5 py-0.5 text-[10.5px] text-fg/70">
            줌 <span className="font-mono font-semibold text-fg">{zoom.toFixed(2)}</span>
            <span className="mx-1.5 text-fg/30">|</span>
            묶음 {clusters.length}개
          </p>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <p className="flex items-baseline justify-between gap-3 text-[11px] text-fg/55">
              <span>
                <span className="font-semibold text-accent">개선 전</span> 프레임마다 계산
              </span>
              <span className="text-base font-bold tabular-nums text-accent">
                {frame}
                <span className="ml-0.5 text-xs font-semibold">회</span>
              </span>
            </p>
            <div className="mt-1.5 flex h-3.5 gap-px" aria-hidden="true">
              {Array.from({ length: FRAMES }, (_, index) => (
                <span
                  key={index}
                  className={`flex-1 rounded-[1px] ${index < frame ? "bg-accent" : "bg-white/8"}`}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="flex items-baseline justify-between gap-3 text-[11px] text-fg/55">
              <span>
                <span className="font-semibold text-(--pa)">개선 후</span> 구간이 바뀔 때만 계산
              </span>
              <span className="text-base font-bold tabular-nums text-(--pa)">
                {bucketRuns}
                <span className="ml-0.5 text-xs font-semibold">회</span>
              </span>
            </p>
            <div className="relative mt-1.5 h-3.5 rounded-[2px] bg-white/8" aria-hidden="true">
              {BOUNDS.map((bound) => (
                <span
                  key={bound}
                  className={`absolute top-0 h-full w-1 -translate-x-full rounded-[1px] transition-colors ${
                    zoom >= bound ? "bg-(--pa) shadow-[0_0_8px_var(--pa)]" : "bg-fg/25"
                  }`}
                  style={{ left: `${percent(bound)}%` }}
                />
              ))}
              <span
                className="absolute -top-0.5 h-[calc(100%+4px)] w-px bg-fg/70"
                style={{ left: `${percent(zoom)}%` }}
              />
            </div>
            <div className="relative mt-1 h-4 text-[10px] text-fg/40" aria-hidden="true">
              <span className="absolute left-0">줌 2</span>
              {BOUNDS.map((bound) => (
                <span
                  key={bound}
                  className="absolute -translate-x-full font-mono"
                  style={{ left: `${percent(bound)}%` }}
                >
                  {bound}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DemoFrame>
  );
}
