"use client";

import { useEffect, useReducer } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus, Segmented, Stat } from "./kit";

/** 데모에서는 1분을 0.2초로 줄여 보여 준다 */
const MINUTE = 200;
/** 이만큼 지나면 멈춘다(분) */
const LIMIT = 60;

type Plan = "same" | "each";

type State = {
  plan: Plan;
  /** 지난 시간(분) */
  minute: number;
  /** 돌발 상황이 발생한 시각(분) */
  events: number[];
};

type Action = { type: "tick" } | { type: "event" } | { type: "plan"; plan: Plan };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "tick":
      return state.minute >= LIMIT ? state : { ...state, minute: state.minute + 1 };
    case "event":
      return { ...state, events: [...state.events, state.minute] };
    case "plan":
      return { plan: action.plan, minute: 0, events: [] };
  }
}

const PLAN_OPTIONS = [
  { value: "same", label: "모두 1초마다", tone: "warn" },
  { value: "each", label: "데이터별 주기" },
] as const;

/** 1초마다 조회할 때의 한 시간 요청 수 */
const EVERY_SECOND = 3600;

type Lane = {
  name: string;
  /** 데이터별 주기에서 한 시간 동안의 요청 수 */
  perHour: number;
  cadence: string;
};

const LANES: Lane[] = [
  { name: "차량 위치", perHour: EVERY_SECOND, cadence: "1초마다" },
  { name: "운행 지표", perHour: 60, cadence: "1분마다" },
  { name: "노선·정류장", perHour: 2, cadence: "30분마다 확인" },
];

const format = (value: number) => value.toLocaleString("ko-KR");

const track = "h-1.5 overflow-hidden rounded-full bg-fg/10";

/** 한 시간을 나타내는 띠. 요청이 일어난 시각에 색이 칠해진다 */
function Strip({
  minute,
  perHour,
  requests,
  color,
}: {
  minute: number;
  perHour: number;
  requests: number;
  color: string;
}) {
  // 1초마다 조회하면 쉬는 구간이 없으므로 지난 시간만큼 모두 칠한다
  if (perHour > LIMIT) {
    return (
      <div className={track}>
        <div
          className="h-full rounded-full transition-[width] duration-200 ease-linear"
          style={{ width: `${(minute / LIMIT) * 100}%`, backgroundColor: color }}
        />
      </div>
    );
  }
  // 드문 조회는 요청한 시각에만 눈금을 찍는다
  return (
    <div className={`flex ${track}`}>
      {Array.from({ length: perHour }, (_, index) => (
        <span key={index} className="flex flex-1 justify-end">
          <span
            className="w-0.5 rounded-full"
            style={{ backgroundColor: index < requests ? color : "transparent" }}
          />
        </span>
      ))}
    </div>
  );
}

/** 데이터마다 바뀌는 주기가 다를 때, 같은 주기로 받는 경우와 주기를 나눈 경우의 요청 수 */
export default function CadenceDemo() {
  const [state, dispatch] = useReducer(reducer, { plan: "each", minute: 0, events: [] });

  useEffect(() => {
    const timer = setInterval(() => dispatch({ type: "tick" }), MINUTE);
    return () => clearInterval(timer);
  }, []);

  const same = state.plan === "same";
  const running = state.minute < LIMIT;
  const perHourOf = (lane: Lane) => (same ? EVERY_SECOND : lane.perHour);
  const requestsOf = (lane: Lane) => Math.floor((state.minute * perHourOf(lane)) / 60);
  const total = LANES.reduce((sum, lane) => sum + requestsOf(lane), 0);

  return (
    <DemoFrame
      title="데이터마다 다른 갱신 주기"
      toolbar={
        <Segmented
          label="조회 방식"
          options={PLAN_OPTIONS}
          value={state.plan}
          onChange={(plan) => dispatch({ type: "plan", plan })}
        />
      }
      footer={
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <Stat label="지난 시간" tone="muted">
            {state.minute}
            <span className="ml-0.5 text-sm font-semibold">분</span>
          </Stat>
          <Stat label="주기 조회 요청" tone={same ? "warn" : undefined}>
            {format(total)}
            <span className="ml-0.5 text-sm font-semibold">회</span>
          </Stat>
          <span className="ml-auto flex flex-wrap gap-2">
            {!running && (
              <DemoButton onClick={() => dispatch({ type: "plan", plan: state.plan })}>
                처음부터
              </DemoButton>
            )}
            <DemoButton tone="primary" onClick={() => dispatch({ type: "event" })} disabled={!running}>
              돌발 상황 발생
            </DemoButton>
          </span>
        </div>
      }
    >
      <DemoHint>
        한 시간 동안 요청이 일어나는 시각을 띠에 칠해 보여 줌. 1분을 0.2초로 줄였고, 요청 수는
        주기로 계산한 값임
      </DemoHint>

      <ul className="mt-3 space-y-1.5">
        <li className="rounded-lg border border-line bg-surface px-3 py-2">
          <div className="flex items-center gap-3">
            <span className="relative flex size-2.5 shrink-0 items-center justify-center" aria-hidden="true">
              <span className="size-2 rounded-full bg-fg/20" />
              {state.events.length > 0 && (
                <span
                  key={state.events.length}
                  className="demo-pulse absolute size-2.5 rounded-full bg-accent-2"
                />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-fg/94">SOS·돌발·장비 장애</span>
              <span className="block text-[10.5px] text-fg/68">발생했을 때만 서버가 보냄 · SSE</span>
            </span>
            <span className="shrink-0 text-xs font-semibold tabular-nums text-fg/85">
              수신 {state.events.length}건
            </span>
          </div>
          <div className={`relative mt-2 ${track}`} aria-hidden="true">
            {state.events.map((minute, index) => (
              <span
                key={index}
                className="absolute inset-y-0 w-[3px] rounded-full bg-accent-2"
                style={{
                  left: `${(minute / LIMIT) * 100}%`,
                  transform: `translateX(-${(minute / LIMIT) * 100}%)`,
                }}
              />
            ))}
          </div>
        </li>

        {LANES.map((lane) => {
          const requests = requestsOf(lane);
          /** 원래 주기보다 자주 조회하고 있는지 */
          const wasteful = same && lane.perHour < EVERY_SECOND;
          const color = wasteful ? "var(--accent)" : "var(--pa)";
          const constant = running && perHourOf(lane) >= EVERY_SECOND;
          return (
            <li key={lane.name} className="rounded-lg border border-line bg-surface px-3 py-2">
              <div className="flex items-center gap-3">
                <span
                  className="relative flex size-2.5 shrink-0 items-center justify-center"
                  aria-hidden="true"
                >
                  <span
                    className="size-2 rounded-full transition-colors"
                    style={{ backgroundColor: constant ? color : "color-mix(in srgb, var(--fg) 20%, transparent)" }}
                  />
                  {constant ? (
                    <span
                      className="absolute size-2.5 animate-ping rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  ) : (
                    requests > 0 &&
                    running && (
                      <span
                        key={requests}
                        className="demo-pulse absolute size-2.5 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                    )
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-fg/94">{lane.name}</span>
                  <span className="block text-[10.5px] text-fg/68">{same ? "1초마다" : lane.cadence}</span>
                </span>
                <span
                  className={`shrink-0 text-xs font-semibold tabular-nums ${
                    wasteful ? "text-accent" : "text-fg/85"
                  }`}
                >
                  요청 {format(requests)}회
                </span>
              </div>
              <div className="mt-2" aria-hidden="true">
                <Strip
                  minute={state.minute}
                  perHour={perHourOf(lane)}
                  requests={requests}
                  color={color}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-1.5 flex justify-between px-3 text-[10px] text-fg/65" aria-hidden="true">
        <span>0분</span>
        <span>30분</span>
        <span>60분</span>
      </p>

      <div className="mt-2.5">
        <DemoStatus warn={same}>
          {same
            ? "모든 데이터를 같은 주기로 받으면, 거의 바뀌지 않는 노선·정류장까지 차량 위치만큼 반복해서 조회함"
            : "발생했을 때만 바뀌는 데이터는 SSE로 받고, 나머지는 바뀌는 주기에 맞춰 조회함"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}
