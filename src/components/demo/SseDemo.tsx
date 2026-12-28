"use client";

import { useEffect, useReducer } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus } from "./kit";

/** 데모는 실제보다 4배 빠르게 진행한다 */
const SPEED = 4;
/** 재연결 대기(초): 실패할 때마다 두 배로 늘리고 30초에서 멈춘다 */
const STEPS = [1, 2, 4, 8, 16, 30];
const MAX_ITEMS = 6;

type Item = { id: number; kind: "SOS" | "돌발" };

type State = {
  serverUp: boolean;
  connected: boolean;
  /** 끊긴 뒤 실패한 재연결 횟수 */
  attempt: number;
  server: Item[];
  screen: Item[];
  nextId: number;
  note: string;
};

type Action = { type: "event" } | { type: "close" } | { type: "toggle" } | { type: "retry" };

const seed: Item[] = [
  { id: 3, kind: "돌발" },
  { id: 2, kind: "SOS" },
  { id: 1, kind: "돌발" },
];

const initial: State = {
  serverUp: true,
  connected: true,
  attempt: 0,
  server: seed,
  screen: seed,
  nextId: 4,
  note: "연결됨 · 서버가 보내는 전체 목록을 그대로 표시함",
};

const waitOf = (attempt: number) => STEPS[Math.min(attempt, STEPS.length - 1)];

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "event": {
      if (state.server.length >= MAX_ITEMS) return state;
      const item: Item = { id: state.nextId, kind: state.nextId % 2 === 0 ? "SOS" : "돌발" };
      const server = [item, ...state.server];
      return {
        ...state,
        server,
        screen: state.connected ? server : state.screen,
        nextId: state.nextId + 1,
        note: state.connected
          ? "이벤트 발생 · 서버가 전체 목록을 보내 화면에 바로 반영됨"
          : "이벤트 발생 · 연결이 끊겨 있어 화면에는 아직 없음",
      };
    }
    case "close": {
      if (state.server.length === 0) return state;
      const server = state.server.slice(0, -1);
      return {
        ...state,
        server,
        screen: state.connected ? server : state.screen,
        note: state.connected
          ? "한 건 종료 · 받은 목록에 없으므로 화면에서도 사라짐"
          : "한 건 종료 · 연결이 끊겨 있어 화면에는 아직 남아 있음",
      };
    }
    case "toggle":
      if (state.serverUp) {
        return {
          ...state,
          serverUp: false,
          connected: false,
          attempt: 0,
          note: "연결 끊김 · 1초 뒤 재연결을 시도함",
        };
      }
      return { ...state, serverUp: true, note: "서버 복구됨 · 다음 재연결 시도에서 연결됨" };
    case "retry": {
      if (state.connected) return state;
      if (state.serverUp) {
        return {
          ...state,
          connected: true,
          attempt: 0,
          screen: state.server,
          note: "재연결 성공 · 전체 목록을 받아 화면 목록을 통째로 바꾸고, 대기 간격은 1초로 되돌림",
        };
      }
      const attempt = state.attempt + 1;
      return {
        ...state,
        attempt,
        note: `재연결 실패 ${attempt}회 · ${waitOf(attempt)}초 뒤 다시 시도함`,
      };
    }
  }
}

function ListBox({
  title,
  badge,
  items,
  tone,
}: {
  title: string;
  badge: string;
  items: Item[];
  tone: "ok" | "warn" | "down";
}) {
  const border =
    tone === "ok" ? "border-line" : tone === "warn" ? "border-accent/45" : "border-fg/22";
  return (
    <div
      className={`min-w-0 rounded-xl border bg-white/[0.055] p-2.5 transition-colors duration-300 sm:p-3 ${border}`}
    >
      <p className="text-xs font-semibold text-fg/94">{title}</p>
      <p
        className={`mt-0.5 text-[10.5px] leading-snug ${
          tone === "ok" ? "text-(--pa)" : tone === "warn" ? "text-accent" : "text-fg/68"
        }`}
      >
        {badge}
      </p>
      <ul className="mt-2 min-h-[9.75rem] space-y-1">
        {items.map((item) => (
          <li
            key={item.id}
            className="animate-feed-in flex items-center gap-1.5 rounded-md bg-white/[0.085] px-2 py-1 text-[11px] text-fg/91"
          >
            <span
              className={`size-1.5 shrink-0 rounded-full ${
                item.kind === "SOS" ? "bg-accent" : "bg-accent-2"
              }`}
            />
            <span className="font-semibold">{item.kind}</span>
            <span className="ml-auto font-mono text-[10px] text-fg/68">
              {String(item.id).padStart(2, "0")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 서버와 상황판 사이의 연결선 */
function Wire({ connected }: { connected: boolean }) {
  return (
    <div className="relative flex items-center justify-center" aria-hidden="true">
      {connected ? (
        <>
          <span className="h-px w-full bg-(--pa)/60" />
          <span className="animate-signal absolute top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-(--pa) shadow-[0_0_10px_var(--pa)]" />
        </>
      ) : (
        <>
          <span className="w-full border-t border-dashed border-accent/60" />
          <span className="absolute rounded bg-ink px-1 text-[10px] font-semibold text-accent">
            끊김
          </span>
        </>
      )}
    </div>
  );
}

/** SSE 연결이 끊겼다가 복구될 때: 재연결 간격 늘리기와 전체 목록 교체 */
export default function SseDemo() {
  const [state, dispatch] = useReducer(reducer, initial);
  const wait = waitOf(state.attempt);

  useEffect(() => {
    if (state.connected) return;
    const timer = setTimeout(() => dispatch({ type: "retry" }), (wait * 1000) / SPEED);
    return () => clearTimeout(timer);
  }, [state.connected, state.attempt, wait]);

  const screenIds = new Set(state.screen.map((item) => item.id));
  const serverIds = new Set(state.server.map((item) => item.id));
  const diff =
    state.server.filter((item) => !screenIds.has(item.id)).length +
    state.screen.filter((item) => !serverIds.has(item.id)).length;
  const waitingIndex = state.connected ? -1 : Math.min(state.attempt, STEPS.length - 1);

  return (
    <DemoFrame
      title="연결이 끊겼다가 복구될 때의 재연결과 목록 일치"
      footer={
        <div className="flex flex-wrap items-center gap-2">
          <DemoButton
            onClick={() => dispatch({ type: "event" })}
            disabled={state.server.length >= MAX_ITEMS}
          >
            이벤트 발생
          </DemoButton>
          <DemoButton onClick={() => dispatch({ type: "close" })} disabled={state.server.length === 0}>
            한 건 종료
          </DemoButton>
          <span className="ml-auto">
            <DemoButton
              tone={state.serverUp ? "warn" : "primary"}
              onClick={() => dispatch({ type: "toggle" })}
            >
              {state.serverUp ? "서버 중단" : "서버 복구"}
            </DemoButton>
          </span>
        </div>
      }
    >
      <DemoHint>
        서버를 중단한 뒤 이벤트를 발생시키고 다시 복구하면, 간격을 늘려 가며 재연결하고 복구 뒤
        화면 목록이 서버와 같아지는 과정을 볼 수 있음
      </DemoHint>

      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1fr)]">
        <ListBox
          title="서버"
          badge={state.serverUp ? `진행 중 ${state.server.length}건` : "중단됨"}
          items={state.server}
          tone={state.serverUp ? "ok" : "down"}
        />
        <Wire connected={state.connected} />
        <ListBox
          title="상황판"
          badge={diff === 0 ? "서버와 일치" : `서버와 ${diff}건 다름`}
          items={state.screen}
          tone={diff === 0 ? "ok" : "warn"}
        />
      </div>

      <div className="mt-4">
        <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-[11px] text-fg/72">
          <span className="font-semibold text-fg/85">재연결 대기 간격</span>
          <span>데모는 실제보다 {SPEED}배 빠르게 진행됨</span>
        </p>
        <ol className="mt-2 grid grid-cols-6 gap-1.5">
          {STEPS.map((seconds, index) => {
            const waiting = index === waitingIndex;
            return (
              <li
                key={seconds}
                className={`relative overflow-hidden rounded-md border py-1.5 text-center text-[11px] font-semibold tabular-nums transition-colors ${
                  waiting ? "border-accent/60 text-accent" : "border-line text-fg/68"
                }`}
              >
                {waiting && (
                  <span
                    key={state.attempt}
                    aria-hidden="true"
                    className="demo-fill absolute inset-0 bg-accent/20"
                    style={{ animationDuration: `${(seconds * 1000) / SPEED}ms` }}
                  />
                )}
                <span className="relative">{seconds}초</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-3">
        <DemoStatus warn={!state.connected}>{state.note}</DemoStatus>
      </div>
    </DemoFrame>
  );
}
