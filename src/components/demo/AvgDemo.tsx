"use client";

import { useState } from "react";
import { DemoFrame, DemoHint, DemoStatus, ModeSwitch, Segmented, Stat, type Mode } from "./kit";

type Service = "a" | "b";

/** 예시 선대: 선박마다 쓰는 위성 서비스와 데이터 사용량(GB) */
const FLEET: { name: string; service: Service; usage: number }[] = [
  { name: "1호", service: "a", usage: 60 },
  { name: "2호", service: "a", usage: 45 },
  { name: "3호", service: "a", usage: 75 },
  { name: "4호", service: "b", usage: 12 },
  { name: "5호", service: "b", usage: 8 },
  { name: "6호", service: "b", usage: 15 },
  { name: "7호", service: "b", usage: 10 },
  { name: "8호", service: "b", usage: 5 },
];

type Pick = Service | "both";

const PICK_OPTIONS = [
  { value: "a", label: "A 서비스만" },
  { value: "b", label: "B 서비스만" },
  { value: "both", label: "함께" },
] as const;

const SERVICE_NAME: Record<Service, string> = { a: "A 서비스", b: "B 서비스" };

/** 서비스 하나만 골랐을 때 평균을 전체 선박 수로 나누던 계산과, 그 서비스를 쓰는 선박 수로 나누는 계산 */
export default function AvgDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [pick, setPick] = useState<Pick>("a");

  const chosen = FLEET.filter((ship) => pick === "both" || ship.service === pick);
  const sum = chosen.reduce((total, ship) => total + ship.usage, 0);
  /** 개선 전에는 언제나 전체 선박 수로 나눈다 */
  const divisor = mode === "before" || pick === "both" ? FLEET.length : chosen.length;
  const average = sum / divisor;
  const wrong = mode === "before" && pick !== "both";

  return (
    <DemoFrame
      title="서비스를 하나만 골랐을 때의 선박당 평균 사용량"
      toolbar={<ModeSwitch mode={mode} onChange={setMode} />}
      footer={
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <Stat label="사용량 합계" tone="muted">
            {sum}
            <span className="ml-0.5 text-sm font-semibold">GB</span>
          </Stat>
          <Stat label="나누는 선박 수" tone={wrong ? "warn" : undefined}>
            {divisor}
            <span className="ml-0.5 text-sm font-semibold">척</span>
          </Stat>
          <Stat label="선박당 평균" tone={wrong ? "warn" : undefined}>
            {average.toFixed(1)}
            <span className="ml-0.5 text-sm font-semibold">GB</span>
          </Stat>
        </div>
      }
    >
      <DemoHint>
        선박 8척 가운데 3척은 A 서비스, 5척은 B 서비스를 씀. 서비스를 골라 선박당 평균이 어떻게
        계산되는지 볼 수 있음
      </DemoHint>

      <div className="mt-3">
        <Segmented label="위성 서비스 선택" options={PICK_OPTIONS} value={pick} onChange={setPick} />
      </div>

      <ul className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
        {FLEET.map((ship) => {
          const used = pick === "both" || ship.service === pick;
          /** 평균을 낼 때 선박 수에 포함되는지 */
          const counted = used || divisor === FLEET.length;
          return (
            <li
              key={ship.name}
              className={`rounded-lg border px-1.5 py-2 text-center transition-colors duration-300 ${
                used
                  ? "border-(--pa)/50 bg-(--pa)/10"
                  : counted
                    ? "border-accent/50 bg-accent/8"
                    : "border-line bg-white/[0.04] opacity-45"
              }`}
            >
              <p className="text-[11px] font-semibold text-fg/94">{ship.name}</p>
              <p className="mt-0.5 text-[10px] text-fg/68">{SERVICE_NAME[ship.service]}</p>
              <p
                className={`mt-1 text-xs font-bold tabular-nums ${
                  used ? "text-(--pa)" : counted ? "text-accent" : "text-fg/65"
                }`}
              >
                {used ? `${ship.usage}GB` : counted ? "0GB" : "제외"}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="mt-3">
        <DemoStatus warn={wrong}>
          {wrong
            ? "그 서비스를 쓰지 않는 선박까지 선박 수에 포함해 나눠, 평균이 실제보다 낮게 나옴"
            : pick === "both"
              ? "서비스를 함께 선택했을 때는 전체 선박 수로 나눔"
              : "서비스를 하나만 선택했을 때는 그 서비스를 쓰는 선박만 세어 나눔"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}
