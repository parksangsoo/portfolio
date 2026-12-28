"use client";

import { useState } from "react";
import { DemoButton, DemoFrame, DemoHint, DemoStatus, ModeSwitch, type Mode } from "./kit";

/** 예시 상품: 면세 상품, 박스당 12,000원 */
const PRICE = 12000;
const MIN = 1;
const MAX = 9;

/** 수량을 바꾸는 방법. 개선 전에는 방법마다 금액 계산식이 따로 들어 있었다 */
type Path = "plus" | "minus" | "input";

const PATHS: { id: Path; name: string }[] = [
  { id: "plus", name: "늘리기 버튼" },
  { id: "minus", name: "줄이기 버튼" },
  { id: "input", name: "직접 입력" },
];

const PATH_NAME: Record<Path, string> = {
  plus: "늘리기 버튼",
  minus: "줄이기 버튼",
  input: "직접 입력",
};

/** 개선 전 예시에서 새 규칙을 반영한 한 곳 */
const FIXED: Path = "plus";

/** 금액 계산 규칙. 새 규칙에서는 면세 상품에 부가세를 더하지 않는다 */
function calcAmount(quantity: number, revised: boolean) {
  return Math.round(quantity * PRICE * (revised ? 1 : 1.1));
}

const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;

const stepButton =
  "flex size-8 items-center justify-center rounded-md border border-line bg-white/[0.085] text-sm font-bold text-fg/91 transition hover:border-fg/40 disabled:opacity-35";

/** 금액 계산식이 수량을 바꾸는 방법마다 따로 있을 때와 한 모듈에 있을 때, 규칙 변경이 반영되는 범위 */
export default function PricingDemo() {
  const [mode, setMode] = useState<Mode>("before");
  const [quantity, setQuantity] = useState(2);
  /** 직접 입력 칸에 적힌 글자 */
  const [text, setText] = useState("2");
  /** 마지막으로 수량을 바꾼 방법 */
  const [lastPath, setLastPath] = useState<Path>("minus");
  /** 새 규칙을 반영했는지 */
  const [revised, setRevised] = useState(false);

  const changeMode = (next: Mode) => {
    setMode(next);
    setRevised(false);
  };

  const press = (next: number, path: Path) => {
    setQuantity(next);
    setText(String(next));
    setLastPath(path);
  };

  const type = (value: string) => {
    setText(value);
    const next = Number(value);
    if (value !== "" && Number.isInteger(next) && next >= MIN && next <= MAX) {
      setQuantity(next);
      setLastPath("input");
    }
  };

  /** 개선 전에는 계산식이 방법마다 따로 있어, 고친 한 곳만 새 규칙을 쓴다 */
  const usesNewRule = (path: Path) => revised && (mode === "after" || path === FIXED);
  const amountOf = (path: Path) => calcAmount(quantity, usesNewRule(path));
  const mismatch = revised && mode === "before";

  return (
    <DemoFrame
      title="금액 계산 규칙을 바꿨을 때 반영되는 범위"
      toolbar={<ModeSwitch mode={mode} onChange={changeMode} />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-fg/72">
            추가할 규칙{" "}
            <span className="font-semibold text-fg/88">면세 상품은 부가세를 더하지 않음</span>
          </p>
          <DemoButton tone="primary" onClick={() => setRevised(!revised)}>
            {revised
              ? "규칙 변경 되돌리기"
              : mode === "before"
                ? "한 곳의 계산식만 수정"
                : "계산 모듈 수정"}
          </DemoButton>
        </div>
      }
    >
      <DemoHint>
        수량은 늘리기·줄이기 버튼과 직접 입력으로 바꿀 수 있음. 규칙 변경 버튼을 누른 뒤 방법을
        바꿔 가며 같은 수량의 금액을 비교해 볼 수 있음. 상품과 규칙은 예시임
      </DemoHint>

      <div className="mt-3 rounded-xl border border-line bg-white/[0.055] p-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-fg/94">면세 상품 · 박스당 {won(PRICE)}</p>
            <p className="mt-0.5 text-[10.5px] text-fg/68">
              방금 쓴 방법 <span className="font-semibold text-fg/85">{PATH_NAME[lastPath]}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" role="group" aria-label="수량">
              <button
                type="button"
                className={stepButton}
                onClick={() => press(quantity - 1, "minus")}
                disabled={quantity <= MIN}
                aria-label="수량 줄이기"
              >
                −
              </button>
              <input
                type="number"
                inputMode="numeric"
                min={MIN}
                max={MAX}
                value={text}
                onChange={(event) => type(event.target.value)}
                onBlur={() => setText(String(quantity))}
                aria-label="수량 직접 입력"
                className="h-8 w-11 [appearance:textfield] rounded-md border border-line bg-ink-2 text-center text-sm font-bold tabular-nums text-fg outline-none focus-visible:border-(--pa) [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                type="button"
                className={stepButton}
                onClick={() => press(quantity + 1, "plus")}
                disabled={quantity >= MAX}
                aria-label="수량 늘리기"
              >
                +
              </button>
            </div>
            <p
              key={`${lastPath}-${amountOf(lastPath)}`}
              className={`animate-feed-in w-[4.75rem] text-right text-sm font-bold tabular-nums ${
                mismatch && !usesNewRule(lastPath) ? "text-accent" : "text-(--pa)"
              }`}
            >
              {won(amountOf(lastPath))}
            </p>
          </div>
        </div>
      </div>

      <div
        className={`mt-2 flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-xs transition-colors duration-300 ${
          mode === "after" ? "border-(--pa)/45 bg-(--pa)/8" : "border-dashed border-line"
        }`}
      >
        {mode === "after" ? (
          <>
            <p className="font-semibold text-fg/94">
              금액 계산 모듈 <span className="font-normal text-fg/72">· 규칙이 있는 한 곳</span>
            </p>
            <span className="shrink-0 font-semibold text-(--pa)">{revised ? "새 규칙" : "기존 규칙"}</span>
          </>
        ) : (
          <p className="text-fg/68">계산식이 아래 세 곳에 따로 들어 있음</p>
        )}
      </div>

      <ul className="mt-2 grid gap-2 sm:grid-cols-3">
        {PATHS.map((path) => {
          const fresh = usesNewRule(path.id);
          const odd = mismatch && !fresh;
          const used = path.id === lastPath;
          return (
            <li
              key={path.id}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors duration-300 sm:block ${
                odd ? "border-accent/55 bg-accent/6" : used ? "border-fg/40 bg-white/[0.085]" : "border-line bg-white/[0.055]"
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-fg/88">{path.name}</p>
                <p className="mt-0.5 text-[10.5px] text-fg/68">
                  {mode === "before" ? "계산식이 이 안에 있음" : "계산 모듈을 호출함"}
                </p>
              </div>
              <div className="flex shrink-0 items-baseline gap-2 sm:mt-2 sm:justify-between">
                <p
                  key={amountOf(path.id)}
                  className={`animate-feed-in text-sm font-bold tabular-nums ${
                    odd ? "text-accent" : "text-(--pa)"
                  }`}
                >
                  {won(amountOf(path.id))}
                </p>
                {revised && (
                  <span className={`text-[10.5px] font-semibold ${odd ? "text-accent" : "text-(--pa)"}`}>
                    {fresh ? "새 규칙" : "이전 규칙"}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-3">
        <DemoStatus warn={mode === "before"}>
          {mode === "before"
            ? revised
              ? "계산식이 방법마다 따로 있어, 한 곳만 고치면 같은 수량도 어떤 방법으로 바꿨는지에 따라 금액이 달라짐"
              : "금액 계산식이 수량을 바꾸는 방법마다 따로 들어 있음. 규칙 변경 버튼을 눌러 보기"
            : revised
              ? "계산 규칙이 한 모듈에 있어, 한 곳만 고치면 어떤 방법으로 수량을 바꿔도 같은 금액이 나옴"
              : "어떤 방법으로 수량을 바꿔도 같은 계산 모듈에 입력값을 넘기고 결과만 보여 줌"}
        </DemoStatus>
      </div>
    </DemoFrame>
  );
}
