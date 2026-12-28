"use client";

import { useState } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus, ModeSwitch, type Mode } from "./kit";

type Org = "가" | "나";

type State = {
  /** 지금 로그인한 계정의 기관 */
  account: Org;
  /** 캐시에 들어 있는 사용자 정보와 노선·정류장이 어느 기관의 것인지 */
  userCache: Org;
  routeCache: Org;
  switched: boolean;
};

const initial: State = { account: "가", userCache: "가", routeCache: "가", switched: false };

const other = (org: Org): Org => (org === "가" ? "나" : "가");

/** 같은 브라우저에서 다른 기관 계정으로 바꿨을 때 캐시에 남는 데이터 */
export default function SessionDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [state, setState] = useState(initial);

  /** 다른 탭에서 계정을 바꾼다. 로그아웃을 거치지 않는다 */
  const switchAccount = () => {
    const account = other(state.account);
    setState({
      account,
      // 사용자 정보는 화면에 들어올 때 다시 받는다
      userCache: account,
      // 개선 후: 세션 키가 바뀌면 사용자 정보만 남기고 초기화한 뒤 다시 받는다
      routeCache: mode === "after" ? account : state.routeCache,
      switched: true,
    });
  };

  const changeMode = (next: Mode) => {
    setMode(next);
    setState(initial);
  };

  const stale = state.routeCache !== state.account;

  return (
    <DemoFrame
      title="계정을 바꾼 뒤 화면에 남는 데이터"
      toolbar={<ModeSwitch mode={mode} onChange={changeMode} />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[11px] text-fg/72">
            세션 키
            <span
              key={state.account}
              className="animate-feed-in rounded-md border border-line bg-white/[0.07] px-2 py-1 font-semibold text-fg/88"
            >
              사용자 {state.account === "가" ? 1 : 2} · {state.account} 기관
            </span>
          </p>
          <DemoButton tone="primary" onClick={switchAccount}>
            다른 탭에서 {other(state.account)} 기관 계정으로 전환
          </DemoButton>
        </div>
      }
    >
      <DemoHint>
        노선·정류장은 오래 캐시해 두는 데이터임. 다른 탭에서 계정을 바꾸면 로그아웃을 거치지 않아
        캐시가 그대로 남음
      </DemoHint>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-white/[0.055] p-3">
          <p className="text-[11px] font-semibold text-fg/85">캐시</p>
          <dl className="mt-2 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.07] px-2.5 py-2">
              <dt className="text-fg/75">사용자 정보</dt>
              <dd key={state.userCache} className="animate-feed-in font-semibold text-(--pa)">
                {state.userCache} 기관
              </dd>
            </div>
            <div
              className={`flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 transition-colors ${
                stale ? "bg-accent/12" : "bg-white/[0.07]"
              }`}
            >
              <dt className="text-fg/75">노선·정류장</dt>
              <dd
                key={state.routeCache}
                className={`animate-feed-in font-semibold ${stale ? "text-accent" : "text-(--pa)"}`}
              >
                {state.routeCache} 기관
              </dd>
            </div>
          </dl>
        </div>

        <div
          className={`rounded-xl border p-3 transition-colors duration-300 ${
            stale ? "border-accent/55 bg-accent/6" : "border-line bg-white/[0.055]"
          }`}
        >
          <p className="flex items-center justify-between gap-2 text-[11px] font-semibold text-fg/85">
            지도에 보이는 노선
            <span className={stale ? "text-accent" : "text-(--pa)"}>
              {stale ? "이전 기관의 노선" : `${state.account} 기관의 노선`}
            </span>
          </p>
          <ul key={state.routeCache} className="mt-2 flex flex-wrap gap-1.5">
            {[1, 2, 3].map((route) => (
              <li
                key={route}
                className={`animate-feed-in rounded-md border px-2 py-1 text-[11px] font-semibold ${
                  stale
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-(--pa)/40 bg-(--pa)/10 text-(--pa)"
                }`}
              >
                {state.routeCache} 기관 노선 {route}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[10.5px] text-fg/68">로그인한 계정: {state.account} 기관</p>
        </div>
      </div>

      <div className="mt-3">
        <DemoStatus warn={mode === "before"}>
          {mode === "before"
            ? state.switched
              ? stale
                ? "로그아웃을 거치지 않아 캐시가 비워지지 않았고, 이전 기관의 노선이 그대로 보임"
                : "원래 계정으로 돌아와 캐시와 계정이 다시 같아졌을 뿐, 캐시는 한 번도 비워지지 않았음"
              : "캐시는 로그아웃할 때만 비움. 계정 전환 버튼을 눌러 보기"
            : state.switched
              ? "세션 키가 바뀐 것을 확인해 사용자 정보만 남기고 캐시를 초기화한 뒤, 보고 있는 화면의 데이터를 다시 받음"
              : "사용자와 소속 기관으로 만든 세션 키를 화면 최상위에서 지켜봄. 계정 전환 버튼을 눌러 보기"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}
