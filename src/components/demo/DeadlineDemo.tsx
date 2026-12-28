"use client";

import { useState } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus, ModeSwitch, type Mode } from "./kit";

/** 예시: 화면에 들어온 시각 16:50, 발주 마감 17:00. 값은 16:50부터 지난 분 */
const ENTERED = 16 * 60 + 50;
const DEADLINE = 17 * 60;
const RANGE = 20;

const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

type Outcome = "saved" | "failed" | "blocked";

/** 발주 확정을 누른 시점에 마감이 지났을 때, 화면의 값으로 판단한 경우와 서버에서 다시 확인한 경우 */
export default function DeadlineDemo() {
  const [mode, setMode] = useState<Mode>("before");
  /** 화면에 들어온 뒤 지난 시간(분) */
  const [elapsed, setElapsed] = useState(4);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  const now = ENTERED + elapsed;
  const passed = now > DEADLINE;

  const confirm = () => {
    if (!passed) setOutcome("saved");
    // 개선 전: 들어올 때 받은 값으로는 발주 가능이므로 저장 요청을 보내고, 서버에서 실패한다
    else if (mode === "before") setOutcome("failed");
    // 개선 후: 확정 시점에 서버 시각으로 다시 확인해 저장 요청을 보내지 않는다
    else setOutcome("blocked");
  };

  const changeMode = (next: Mode) => {
    setMode(next);
    setOutcome(null);
  };

  const changeTime = (value: number) => {
    setElapsed(value);
    setOutcome(null);
  };

  const message =
    outcome === "saved"
      ? "마감 전이라 발주가 저장됨"
      : outcome === "failed"
        ? "화면에서는 발주 가능으로 보여 저장 요청을 보냈지만 서버에서 실패함. 사용자는 왜 실패했는지 알기 어려움"
        : outcome === "blocked"
          ? "확정 시점에 서버에서 마감 정보를 다시 받아 서버 시각과 비교함. 저장 요청을 보내지 않고 마감 안내를 띄움"
          : mode === "before"
            ? "화면에 들어올 때 받은 값으로만 판단함. 시각을 옮긴 뒤 발주 확정을 눌러 보기"
            : "발주 확정을 누른 시점에 서버에서 다시 확인함. 시각을 옮긴 뒤 발주 확정을 눌러 보기";

  return (
    <DemoFrame
      title="화면을 켜 둔 사이 마감이 지났을 때"
      toolbar={<ModeSwitch mode={mode} onChange={changeMode} />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-fg/72">
            화면에 보이는 판정{" "}
            <span className={`font-semibold ${mode === "before" && passed ? "text-accent" : "text-(--pa)"}`}>
              {mode === "before" ? "발주 가능 · 들어올 때 받은 값" : "확정할 때 다시 확인"}
            </span>
          </p>
          <DemoButton tone="primary" onClick={confirm}>
            발주 확정
          </DemoButton>
        </div>
      }
    >
      <DemoHint>
        16시 50분에 발주 화면에 들어왔고 마감은 17시임. 아래 막대로 시각을 옮긴 뒤 발주 확정을
        누르면 결과가 달라짐
      </DemoHint>

      <div className="mt-3 rounded-xl border border-line bg-white/[0.055] px-3.5 pt-3 pb-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[11px] font-semibold text-fg/85">서버의 현재 시각</p>
          <p className={`text-xl font-bold tabular-nums ${passed ? "text-accent" : "text-(--pa)"}`}>
            {clock(now)}
            <span className="ml-2 text-xs font-semibold">{passed ? "마감 지남" : "마감 전"}</span>
          </p>
        </div>
        <input
          type="range"
          min={0}
          max={RANGE}
          value={elapsed}
          onChange={(event) => changeTime(Number(event.target.value))}
          aria-label="서버의 현재 시각"
          aria-valuetext={clock(now)}
          className="mt-3 w-full accent-(--pa)"
        />
        <div className="relative mt-1 h-4 text-[10px] text-fg/68" aria-hidden="true">
          <span className="absolute left-0">{clock(ENTERED)} 화면 진입</span>
          <span className="absolute left-1/2 -translate-x-1/2 font-semibold text-accent-2">
            {clock(DEADLINE)} 마감
          </span>
          <span className="absolute right-0">{clock(ENTERED + RANGE)}</span>
        </div>
      </div>

      {outcome ? (
        <div
          key={`${outcome}-${elapsed}`}
          className={`animate-feed-in mt-3 rounded-xl border px-3.5 py-3 text-sm font-semibold ${
            outcome === "saved"
              ? "border-(--pa)/45 bg-(--pa)/10 text-(--pa)"
              : "border-accent/50 bg-accent/10 text-accent"
          }`}
        >
          <span className="mr-2 text-[10.5px] font-semibold opacity-70">
            {outcome === "blocked" ? "안내 창" : "저장 요청"}
          </span>
          {outcome === "saved" && "저장됨"}
          {outcome === "failed" && "보냈지만 실패함"}
          {outcome === "blocked" && "마감시간이 지나서 발주할 수 없습니다."}
        </div>
      ) : (
        <p className="mt-3 rounded-xl border border-dashed border-line px-3.5 py-3 text-sm text-fg/65">
          발주 확정을 누르면 결과가 여기에 표시됨
        </p>
      )}

      <div className="mt-3">
        <DemoStatus warn={outcome === "failed"}>{message}</DemoStatus>
      </div>
    </DemoFrame>
  );
}
