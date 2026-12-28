"use client";

import { useState } from "react";
import { DemoFrame, DemoHint, DemoStatus, Segmented } from "./kit";

/** 화면에 보이는 경도 범위: 동경 100도부터 날짜변경선을 지나 서경 100도까지 */
const WEST = 100;
const SCALE = 2;
const WIDTH = (360 - 2 * WEST) * SCALE;
const HEIGHT = 150;

/** 항적 지점 [경도, 위도]. 날짜변경선을 넘으면서 경도가 양수에서 음수로 바뀐다 */
const TRACK: [number, number][] = [
  [128, 34],
  [140, 35.5],
  [152, 37.5],
  [163, 39.5],
  [172, 41],
  [-178, 42.5],
  [-166, 43.5],
  [-153, 44.5],
  [-140, 45.5],
  [-127, 46.5],
];

const toX = (longitude: number) => (longitude - WEST) * SCALE;
const toY = (latitude: number) => (56 - latitude) * 5.4;

/** 이웃한 두 지점의 경도가 지도 반대편에 있으면 360을 더하거나 빼 이어지게 한다 */
function fixLongitudes(track: [number, number][]) {
  let previous = track[0][0];
  return track.map(([longitude, latitude]) => {
    let fixed = longitude;
    while (fixed - previous > 180) fixed -= 360;
    while (fixed - previous < -180) fixed += 360;
    previous = fixed;
    return [fixed, latitude] as [number, number];
  });
}

const FIXED = fixLongitudes(TRACK);

const toPoints = (track: [number, number][], shift = 0) =>
  track.map(([longitude, latitude]) => `${toX(longitude + shift)},${toY(latitude)}`).join(" ");

/** 지도는 세계를 옆으로 이어 붙여 그리므로, 보정하지 않은 선도 양옆 복사본까지 함께 그린다 */
const RAW_LINES = [-360, 0, 360].map((shift) => toPoints(TRACK, shift));
const FIXED_LINE = toPoints(FIXED);

const MERIDIANS = [120, 140, 160, 180, 200, 220, 240];
const meridianLabel = (longitude: number) =>
  longitude === 180 ? "180°" : longitude < 180 ? `동경 ${longitude}°` : `서경 ${360 - longitude}°`;

type Fix = "off" | "on";

const FIX_OPTIONS = [
  { value: "off", label: "보정 전", tone: "warn" },
  { value: "on", label: "보정 후" },
] as const;

/** 날짜변경선을 넘는 항로: 경도를 보정하지 않으면 선이 지도를 가로지른다 */
export default function DatelineDemo() {
  const [fix, setFix] = useState<Fix>("off");
  const crossing = TRACK.findIndex(([longitude], index) => index > 0 && longitude < 0);

  return (
    <DemoFrame
      title="날짜변경선을 넘는 항로 그리기"
      toolbar={<Segmented label="경도 보정" options={FIX_OPTIONS} value={fix} onChange={setFix} />}
    >
      <DemoHint>
        태평양을 건너는 항로는 경도가 180에서 -180으로 바뀜. 보정 전과 후를 눌러 선이 어떻게
        그려지는지 비교해 볼 수 있음
      </DemoHint>

      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-board">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="block w-full" role="img" aria-label="항로 지도">
          {MERIDIANS.map((longitude) => (
            <g key={longitude}>
              <line
                x1={toX(longitude)}
                x2={toX(longitude)}
                y1="0"
                y2={HEIGHT}
                stroke={longitude === 180 ? "var(--accent-2-ink)" : "var(--fg)"}
                strokeOpacity={longitude === 180 ? 1 : 0.13}
                strokeWidth={longitude === 180 ? 1 : 0.6}
                strokeDasharray={longitude === 180 ? "4 3" : undefined}
              />
              <text
                x={toX(longitude)}
                y={HEIGHT - 5}
                textAnchor="middle"
                fontSize="7"
                fill={longitude === 180 ? "var(--accent-2-ink)" : "var(--fg)"}
                fillOpacity={longitude === 180 ? 1 : 0.65}
              >
                {meridianLabel(longitude)}
              </text>
            </g>
          ))}
          <text x={toX(180) + 4} y="11" fontSize="7.5" fontWeight="600" fill="var(--accent-2-ink)">
            날짜변경선
          </text>

          {fix === "off" ? (
            <g key="off">
              {RAW_LINES.map((points) => (
                <polyline
                  key={points}
                  points={points}
                  pathLength="1"
                  className="demo-draw"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              ))}
            </g>
          ) : (
            <polyline
              key="on"
              points={FIXED_LINE}
              pathLength="1"
              className="demo-draw"
              fill="none"
              stroke="var(--pa)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          )}

          {FIXED.map(([longitude, latitude], index) => (
            <circle
              key={longitude}
              cx={toX(longitude)}
              cy={toY(latitude)}
              r={index === 0 || index === FIXED.length - 1 ? 3 : 2}
              fill={fix === "off" ? "var(--accent)" : "var(--pa)"}
            />
          ))}
          <text x={toX(FIXED[0][0])} y={toY(FIXED[0][1]) + 12} textAnchor="middle" fontSize="7" fill="var(--fg)" fillOpacity="0.78">
            출발
          </text>
          <text
            x={toX(FIXED[FIXED.length - 1][0])}
            y={toY(FIXED[FIXED.length - 1][1]) - 7}
            textAnchor="middle"
            fontSize="7"
            fill="var(--fg)"
            fillOpacity="0.78"
          >
            도착
          </text>
        </svg>
      </div>

      <div className="mt-3 overflow-x-auto no-scrollbar">
        <p className="text-[11px] font-semibold text-fg/78">
          선을 그릴 때 쓰는 경도 값
        </p>
        <ol className="mt-1.5 flex w-max gap-1 font-mono text-[10.5px]">
          {(fix === "off" ? TRACK : FIXED).map(([longitude], index) => {
            const changed = index >= crossing;
            return (
              <li
                key={index}
                className={`rounded px-1.5 py-1 tabular-nums ${
                  changed
                    ? fix === "off"
                      ? "bg-accent/12 text-accent"
                      : "bg-(--pa)/14 text-(--pa)"
                    : "bg-fg/[0.06] text-fg/75"
                }`}
              >
                {longitude}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-3">
        <DemoStatus warn={fix === "off"}>
          {fix === "off"
            ? "경도 172 다음 지점이 -178이라, 가까운 방향이 아니라 지도 반대편으로 돌아가는 선이 그려짐"
            : "이웃한 두 지점의 경도가 서로 지도 반대편에 있으면 한쪽에 360을 더해 -178을 182로 바꿔, 선이 끊기지 않고 이어짐"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}
