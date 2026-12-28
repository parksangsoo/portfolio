"use client";

import { useEffect, useState } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus } from "./kit";
import { Check, Close } from "@/components/ui/icons";

/** 커밋 전에 자동으로 실행되는 검사 */
const CHECKS = ["타입 검사", "린트", "테스트"] as const;
/** 검사 뒤의 단계: 커밋, 사람 검토 */
const STAGES = [...CHECKS, "커밋", "사람 검토"] as const;

type Scenario = {
  label: string;
  /** 걸리는 단계의 순서. 자동 검사를 모두 통과하면 3(커밋) 이후 */
  failAt: number | null;
  /** 사람 검토 단계에서 체크리스트로 걸리는지 */
  caughtInReview?: boolean;
  message: string;
};

const SCENARIOS: Scenario[] = [
  {
    label: "규칙을 지킨 코드",
    failAt: null,
    message: "검사를 모두 통과해 커밋되고, 사람 검토에서도 걸리는 항목이 없음",
  },
  {
    label: "타입 오류",
    failAt: 0,
    message: "타입 검사에서 실패해 커밋되지 않음",
  },
  {
    label: "다른 영역 직접 참조",
    failAt: 1,
    message: "영역 간 직접 참조를 금지하는 린트 규칙에 걸려 커밋되지 않음",
  },
  {
    label: "테스트 실패",
    failAt: 2,
    message: "테스트가 실패해 커밋되지 않음",
  },
  {
    label: "서버 데이터를 전역 상태에 복사",
    failAt: null,
    caughtInReview: true,
    message:
      "자동 검사로는 잡기 어려워 커밋은 되지만, 사람 검토 단계의 체크리스트에서 걸러짐",
  },
];

/** 단계 하나를 처리하는 시간(ms) */
const STEP = 520;

type StageState = "idle" | "running" | "pass" | "fail" | "skip" | "flag";

/** AI가 만든 코드가 커밋되기까지 거치는 검사 */
export default function PipelineDemo() {
  const [choice, setChoice] = useState(0);
  /** 지금까지 끝난 단계 수. -1이면 아직 실행하지 않음 */
  const [progress, setProgress] = useState(-1);
  const scenario = SCENARIOS[choice];
  const last = scenario.failAt ?? STAGES.length - 1;
  const running = progress >= 0 && progress <= last;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setProgress((value) => value + 1), STEP);
    return () => clearTimeout(timer);
  }, [running, progress]);

  const run = (index: number) => {
    setChoice(index);
    setProgress(0);
  };

  const stateOf = (index: number): StageState => {
    if (progress < 0) return "idle";
    if (scenario.failAt !== null && index > scenario.failAt) return progress > last ? "skip" : "idle";
    if (index === progress && running) return "running";
    if (index >= progress) return "idle";
    if (index === scenario.failAt) return "fail";
    if (index === STAGES.length - 1 && scenario.caughtInReview) return "flag";
    return "pass";
  };

  const finished = progress > last;
  const blocked = finished && scenario.failAt !== null;

  return (
    <DemoFrame title="AI가 작성한 코드가 커밋되기까지">
      <DemoHint>
        아래에서 코드의 종류를 고르면 커밋 전 검사가 차례로 실행됨. 어느 단계에서 걸리는지 볼 수
        있음
      </DemoHint>

      <div className="mt-3 flex flex-wrap gap-2">
        {SCENARIOS.map((item, index) => (
          <DemoButton
            key={item.label}
            tone={index === choice && progress >= 0 ? "primary" : undefined}
            onClick={() => run(index)}
            disabled={running}
          >
            {item.label}
          </DemoButton>
        ))}
      </div>

      <ol className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-2">
        {STAGES.map((stage, index) => {
          const state = stateOf(index);
          const style =
            state === "pass"
              ? "border-(--pa)/55 bg-(--pa)/10 text-(--pa)"
              : state === "fail" || state === "flag"
                ? "border-accent/60 bg-accent/12 text-accent"
                : state === "running"
                  ? "border-fg/50 bg-white/[0.11] text-fg"
                  : state === "skip"
                    ? "border-line bg-transparent text-fg/55"
                    : "border-line bg-white/[0.055] text-fg/72";
          return (
            <li
              key={stage}
              className={`flex min-h-[4.5rem] flex-col items-center justify-center gap-1.5 rounded-lg border px-1 py-2 text-center transition-colors duration-300 ${style}`}
            >
              <span className="flex size-5 items-center justify-center" aria-hidden="true">
                {state === "pass" && <Check className="size-4" />}
                {(state === "fail" || state === "flag") && <Close className="size-4" />}
                {state === "running" && (
                  <span className="size-3.5 animate-spin rounded-full border-2 border-fg/34 border-t-fg" />
                )}
                {(state === "idle" || state === "skip") && (
                  <span className="font-mono text-[10px] opacity-70">{index + 1}</span>
                )}
              </span>
              <span className="text-[10.5px] leading-tight font-semibold sm:text-[11px]">{stage}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-[10.5px] text-fg/65">
        1~3은 커밋 전에 자동으로 실행되는 검사, 5는 체크리스트로 사람이 확인하는 단계
      </p>

      <div className="mt-3">
        <DemoStatus warn={blocked || (finished && !!scenario.caughtInReview)}>
          {progress < 0
            ? "코드의 종류를 고르면 검사가 시작됨"
            : finished
              ? scenario.message
              : `${STAGES[Math.min(progress, STAGES.length - 1)]} 진행 중`}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}
