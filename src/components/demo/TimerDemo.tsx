"use client";

import { useEffect, useReducer } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus, ModeSwitch, Stat, type Mode } from "./kit";

/** 갱신 주기(10분)를 데모에서는 3초로 줄인다 */
const CYCLE = 3000;
/** 자동 재진입에서 화면을 한 번 바꾸는 간격 */
const STEP = 360;

type State = {
  mode: Mode;
  onMap: boolean;
  /** 살아 있는 갱신 타이머 (만든 순서의 번호) */
  timers: number[];
  nextTimer: number;
  /** 지도 페이지에 다시 들어온 횟수 */
  reentries: number;
  /** 자동 재진입에서 남은 화면 전환 횟수 */
  auto: number;
  /** 지난 주기 수와 그 주기의 호출 수 */
  cycle: number;
  calls: number;
};

type Action =
  | { type: "mode"; mode: Mode }
  | { type: "toggle" }
  | { type: "auto" }
  | { type: "autoStep" }
  | { type: "cycle" };

const start = (mode: Mode): State => ({
  mode,
  onMap: true,
  timers: [1],
  nextTimer: 2,
  reentries: 0,
  auto: 0,
  cycle: 0,
  calls: 0,
});

function toggle(state: State): State {
  if (state.onMap) {
    // 지도 페이지를 벗어남: 개선 후에는 이 페이지가 만든 타이머를 정리한다
    return {
      ...state,
      onMap: false,
      timers: state.mode === "after" ? state.timers.slice(0, -1) : state.timers,
    };
  }
  // 지도 페이지에 다시 들어옴: 타이머를 새로 만든다
  return {
    ...state,
    onMap: true,
    timers: [...state.timers, state.nextTimer],
    nextTimer: state.nextTimer + 1,
    reentries: state.reentries + 1,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "mode":
      return start(action.mode);
    case "toggle":
      return toggle(state);
    case "auto":
      // 벗어났다가 돌아오기를 5번 되풀이한다
      return { ...start(state.mode), auto: 10 };
    case "autoStep":
      return { ...toggle(state), auto: state.auto - 1 };
    case "cycle":
      return { ...state, cycle: state.cycle + 1, calls: state.timers.length };
  }
}

/** 페이지를 벗어날 때 갱신 타이머를 정리하지 않으면 재진입할 때마다 호출이 늘어난다 */
export default function TimerDemo() {
  const [state, dispatch] = useReducer(reducer, "before", start);

  useEffect(() => {
    const timer = setInterval(() => dispatch({ type: "cycle" }), CYCLE);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (state.auto <= 0) return;
    const timer = setTimeout(() => dispatch({ type: "autoStep" }), STEP);
    return () => clearTimeout(timer);
  }, [state.auto]);

  const busy = state.auto > 0;
  const current = state.onMap ? state.timers[state.timers.length - 1] : null;

  return (
    <DemoFrame
      title="지도 페이지에 다시 들어올 때마다 늘어나는 갱신 타이머"
      toolbar={
        <ModeSwitch
          mode={state.mode}
          onChange={(mode) => dispatch({ type: "mode", mode })}
          disabled={busy}
        />
      }
      footer={
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <Stat label="다시 들어온 횟수" tone="muted">
            {state.reentries}
            <span className="ml-0.5 text-sm font-semibold">회</span>
          </Stat>
          <Stat label="주기마다 선박 목록 호출" tone={state.timers.length > 1 ? "warn" : undefined}>
            {state.timers.length}
            <span className="ml-0.5 text-sm font-semibold">회</span>
          </Stat>
          <span className="ml-auto flex flex-wrap gap-2">
            <DemoButton onClick={() => dispatch({ type: "toggle" })} disabled={busy}>
              {state.onMap ? "다른 메뉴로 이동" : "지도로 돌아오기"}
            </DemoButton>
            <DemoButton tone="primary" onClick={() => dispatch({ type: "auto" })} disabled={busy}>
              5회 재진입
            </DemoButton>
          </span>
        </div>
      }
    >
      <DemoHint>
        다른 메뉴에 갔다가 지도로 돌아오기를 되풀이하면, 살아 있는 타이머 수만큼 주기마다 호출이
        일어남. 10분 주기를 데모에서는 3초로 줄임
      </DemoHint>

      <div className="mt-3 flex gap-1.5 text-xs" aria-hidden="true">
        {["지도", "모니터링"].map((name, index) => {
          const active = (index === 0) === state.onMap;
          return (
            <span
              key={name}
              className={`rounded-md px-3 py-1.5 font-semibold transition-colors ${
                active ? "bg-(--pa)/18 text-(--pa)" : "bg-white/[0.07] text-fg/65"
              }`}
            >
              {name}
            </span>
          );
        })}
        <span className="ml-auto self-center text-[11px] text-fg/68">
          지금 보는 화면: {state.onMap ? "지도" : "다른 메뉴"}
        </span>
      </div>

      <div className="mt-3 rounded-xl border border-line bg-white/[0.055] p-3">
        <p className="text-[11px] font-semibold text-fg/85">살아 있는 갱신 타이머</p>
        <ul className="mt-2 flex min-h-[4.25rem] flex-wrap content-start gap-1.5">
          {state.timers.map((timer) => {
            const leaked = timer !== current;
            return (
              <li
                key={timer}
                className={`animate-feed-in rounded-md border px-2 py-1 text-[11px] font-semibold ${
                  leaked
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-(--pa)/45 bg-(--pa)/10 text-(--pa)"
                }`}
              >
                타이머 {timer}
                <span className="ml-1.5 font-normal opacity-80">
                  {leaked ? "정리 안 됨" : "현재 페이지"}
                </span>
              </li>
            );
          })}
          {state.timers.length === 0 && (
            <li className="text-[11px] text-fg/65">없음 · 지도가 보이지 않는 동안은 갱신하지 않음</li>
          )}
        </ul>

        <div className="mt-3 flex items-center gap-3">
          <span className="shrink-0 text-[11px] text-fg/72">다음 주기까지</span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/13" aria-hidden="true">
            <span
              key={state.cycle}
              className="demo-fill block h-full rounded-full bg-(--pa)"
              style={{ animationDuration: `${CYCLE}ms` }}
            />
          </span>
        </div>
        <p className="mt-2 text-[11px] text-fg/75" aria-live="polite">
          {state.cycle === 0
            ? "첫 주기를 기다리는 중"
            : `방금 주기에 선박 목록 API를 ${state.calls}회 호출함`}
        </p>
      </div>

      <div className="mt-3">
        <DemoStatus warn={state.mode === "before"}>
          {state.mode === "before"
            ? "페이지를 벗어나도 타이머를 정리하지 않아, 다시 들어올 때마다 타이머가 하나씩 늘어남"
            : "페이지가 사라질 때 타이머를 정리해, 몇 번을 다시 들어와도 타이머는 하나뿐임"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}
